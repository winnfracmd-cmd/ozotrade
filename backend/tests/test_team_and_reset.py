# My Team API (/api/team) + password reset flow + login regression
import os
import random
import time
import uuid
import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"

CREATED_EMAILS = []


def _db():
    env = {}
    with open("/app/backend/.env") as f:
        for line in f:
            if "=" in line:
                k, v = line.strip().split("=", 1)
                env[k] = v.strip('"')
    return MongoClient(env["MONGO_URL"])[env["DB_NAME"]]


def uniq_mobile():
    return random.choice("6789") + str(int(time.time() * 1000))[-5:] + f"{random.randint(0, 9999):04d}"


def register(sponsor, name):
    s = requests.Session()
    email = f"test_team_{uuid.uuid4().hex[:10]}@example.com"
    r = s.post(f"{API}/auth/register", json={
        "name": name, "sponsor_id": sponsor, "email": email, "mobile": uniq_mobile(),
        "password": "TestPass123", "accept_terms": True, "position": "R"})
    assert r.status_code == 200, r.text
    CREATED_EMAILS.append(email)
    return s, email, r.json()


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    db = _db()
    for e in reversed(CREATED_EMAILS):
        db.users.delete_one({"email": e})
        db.password_reset_tokens.delete_many({"email": e})
        db.login_attempts.delete_many({"identifier": e})


@pytest.fixture(scope="module")
def sponsor_with_team():
    s, email, me = register("OZO10001", "TEST_ Team Lead")
    kids = []
    for i in range(6):
        _, _, k = register(me["member_id"], f"TEST_ Kid {i}")
        kids.append(k)
        time.sleep(0.05)
    return s, me, kids


# Team endpoint
class TestTeam:
    def test_team_requires_auth(self):
        r = requests.get(f"{API}/team")
        assert r.status_code == 401

    def test_team_empty_for_new_member(self):
        s, _, _ = register("OZO10001", "TEST_ Lonely")
        r = s.get(f"{API}/team")
        assert r.status_code == 200
        assert r.json() == {"count": 0, "members": []}

    def test_team_lists_children_newest_first(self, sponsor_with_team):
        s, me, kids = sponsor_with_team
        r = s.get(f"{API}/team")
        assert r.status_code == 200
        d = r.json()
        assert d["count"] == 6 and len(d["members"]) == 6
        ids = [m["member_id"] for m in d["members"]]
        assert ids == [k["member_id"] for k in reversed(kids)]
        for m in d["members"]:
            assert set(m.keys()) == {"name", "member_id", "joined_at"}
            assert m["name"].startswith("TEST_ Kid")
            assert isinstance(m["joined_at"], str)

    def test_team_existing_lead(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"user_id": "OZO10009", "password": "Test@1234"})
        assert r.status_code == 200, r.text
        assert r.json()["member_id"] == "OZO10009"
        d = s.get(f"{API}/team").json()
        assert any(m["member_id"] == "OZO10010" and m["name"] == "Child One" for m in d["members"])
        assert "email" not in str(d) and "mobile" not in str(d)


# Forgot / reset password
class TestReset:
    def test_forgot_invalid_email_422(self):
        assert requests.post(f"{API}/auth/forgot-password", json={"email": "bad"}).status_code == 422

    def test_forgot_unknown_email_generic(self):
        r = requests.post(f"{API}/auth/forgot-password", json={"email": "nobody_xyz@example.com"})
        assert r.status_code == 200 and "reset link" in r.json()["message"]

    def test_reset_bad_token(self):
        r = requests.post(f"{API}/auth/reset-password", json={"token": "bogus", "new_password": "NewPass123"})
        assert r.status_code == 400 and r.json()["detail"] == "Invalid or expired token"

    def test_reset_short_password_422(self):
        r = requests.post(f"{API}/auth/reset-password", json={"token": "bogus", "new_password": "short"})
        assert r.status_code == 422

    def test_full_reset_flow(self):
        _, email, me = register("OZO10001", "TEST_ Reset User")
        r = requests.post(f"{API}/auth/forgot-password", json={"email": email})
        assert r.status_code == 200
        tok = _db().password_reset_tokens.find_one({"email": email}, sort=[("created_at", -1)])["token"]
        r = requests.post(f"{API}/auth/reset-password", json={"token": tok, "new_password": "BrandNew123"})
        assert r.status_code == 200, r.text
        assert requests.post(f"{API}/auth/login", json={"user_id": me["member_id"], "password": "TestPass123"}).status_code == 401
        r = requests.post(f"{API}/auth/login", json={"user_id": me["member_id"], "password": "BrandNew123"})
        assert r.status_code == 200 and r.json()["email"] == email
        r = requests.post(f"{API}/auth/reset-password", json={"token": tok, "new_password": "Again12345"})
        assert r.status_code == 400 and r.json()["detail"] == "Token already used"


# Login
class TestLogin:
    def test_wrong_password(self):
        r = requests.post(f"{API}/auth/login", json={"user_id": "OZO10009", "password": "nope"})
        assert r.status_code == 401 and r.json()["detail"] == "Invalid User ID or password"
        # clear attempt so we don't trend toward lockout
        _db().login_attempts.delete_many({"identifier": "OZO10009"})

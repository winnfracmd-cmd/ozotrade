# Forgot-password email, Forgot-User-ID email, rate limit, login by User ID regression
import os
import random
import time
import uuid
import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
CREATED = []  # (user _id, email)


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


def register(email=None, name="TEST_ Email User"):
    email = email or f"test_em_{uuid.uuid4().hex[:10]}@example.com"
    mobile = uniq_mobile()
    r = requests.post(f"{API}/auth/register", json={
        "name": name, "sponsor_id": "OZO10001", "email": email, "mobile": mobile,
        "password": "TestPass123", "accept_terms": True, "position": "R"})
    assert r.status_code == 200, r.text
    d = r.json()
    CREATED.append(email)
    return email, mobile, d


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    db = _db()
    for e in reversed(CREATED):
        u = db.users.find_one({"email": e})
        if u:
            db.email_log.delete_many({"user_id": u["_id"]})
            db.users.delete_one({"_id": u["_id"]})
        db.password_reset_tokens.delete_many({"email": e})


GENERIC_UID = "If an account matches, your User ID has been sent to the registered email"
GENERIC_PW = "If the email exists, a reset link has been sent"


# Forgot User ID validation
class TestForgotUserIdValidation:
    @pytest.mark.parametrize("ident", ["12345", "abcdef", "5123456789", "98765432101", ""])
    def test_invalid_400(self, ident):
        r = requests.post(f"{API}/auth/forgot-user-id", json={"identifier": ident})
        assert r.status_code == 400, r.text
        assert r.json()["detail"] == "Enter your registered email or 10-digit mobile number"

    def test_missing_field_422(self):
        assert requests.post(f"{API}/auth/forgot-user-id", json={}).status_code == 422

    @pytest.mark.parametrize("ident", ["9999999999", "+91 99999 99998", "nobody_zz@example.com"])
    def test_unknown_generic(self, ident):
        r = requests.post(f"{API}/auth/forgot-user-id", json={"identifier": ident})
        assert r.status_code == 200
        assert r.json() == {"message": GENERIC_UID}

    def test_existing_lead_no_member_id_leak(self):
        # existing member by email (example.com -> provider rejects; still generic)
        r = requests.post(f"{API}/auth/forgot-user-id", json={"identifier": "LEAD1795881484@example.com"})
        assert r.status_code == 200
        assert "OZO" not in r.text and r.json() == {"message": GENERIC_UID}


# Forgot password
class TestForgotPassword:
    def test_unknown_generic(self):
        r = requests.post(f"{API}/auth/forgot-password", json={"email": "nobody_qq@example.com"})
        assert r.status_code == 200 and r.json() == {"message": GENERIC_PW}

    def test_invalid_422(self):
        assert requests.post(f"{API}/auth/forgot-password", json={"email": "bad"}).status_code == 422


# Rate limit: 3 emails per user per 15 min; endpoint always 200
class TestRateLimit:
    def test_user_id_rate_limit(self):
        email, mobile, d = register()
        db = _db()
        uid = db.users.find_one({"email": email})["_id"]
        for i in range(5):
            ident = mobile if i % 2 == 0 else f"+91{mobile}"
            r = requests.post(f"{API}/auth/forgot-user-id", json={"identifier": ident})
            assert r.status_code == 200 and d["member_id"] not in r.text
        assert db.email_log.count_documents({"kind": "user_id", "user_id": uid}) == 3

    def test_reset_rate_limit(self):
        email, _, _ = register()
        db = _db()
        uid = db.users.find_one({"email": email})["_id"]
        for _ in range(4):
            r = requests.post(f"{API}/auth/forgot-password", json={"email": email})
            assert r.status_code == 200 and r.json() == {"message": GENERIC_PW}
        assert db.email_log.count_documents({"kind": "reset", "user_id": uid}) == 3
        assert db.password_reset_tokens.count_documents({"email": email}) == 4


# Real delivery path via resend.dev test inbox
class TestRealDelivery:
    def test_delivered(self):
        db = _db()
        if db.users.find_one({"email": "delivered@resend.dev"}):
            pytest.skip("delivered@resend.dev already registered")
        email, mobile, d = register(email="delivered@resend.dev", name="TEST_ Delivered")
        r1 = requests.post(f"{API}/auth/forgot-user-id", json={"identifier": mobile})
        r2 = requests.post(f"{API}/auth/forgot-password", json={"email": email})
        assert r1.status_code == 200 and r2.status_code == 200
        assert d["member_id"] not in r1.text


# Login by User ID regression
class TestLoginByUserId:
    def test_login_lead(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"user_id": "ozo10009", "password": "Test@1234"})
        assert r.status_code == 200, r.text
        assert r.json()["member_id"] == "OZO10009"
        assert "access_token" in s.cookies.get_dict()
        me = s.get(f"{API}/auth/me")
        assert me.status_code == 200 and me.json()["member_id"] == "OZO10009"

    def test_wrong_password(self):
        r = requests.post(f"{API}/auth/login", json={"user_id": "OZO10009", "password": "nopeNope1"})
        assert r.status_code == 401 and r.json()["detail"] == "Invalid User ID or password"

    def test_register_then_login(self):
        email, _, d = register()
        r = requests.post(f"{API}/auth/login", json={"user_id": d["member_id"], "password": "TestPass123"})
        assert r.status_code == 200 and r.json()["email"] == email

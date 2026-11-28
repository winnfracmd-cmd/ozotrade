# Registration (Sponsor ID / member_id / mobile) + sponsor lookup + login regression
import os
import random
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"


def uniq_mobile():
    return random.choice("6789") + str(int(time.time() * 1000))[-5:] + f"{random.randint(0, 9999):04d}"


def payload(**kw):
    p = {
        "name": "TEST_ Reg User",
        "sponsor_id": "OZO10001",
        "email": f"test_reg_{uuid.uuid4().hex[:10]}@example.com",
        "mobile": uniq_mobile(),
        "password": "TestPass123",
        "accept_terms": True,
        "position": "R",
    }
    p.update(kw)
    GEN_EMAILS.append(p["email"])
    return p


GEN_EMAILS = []


@pytest.fixture(scope="module", autouse=True)
def _cleanup_created():
    # delete only users whose emails this module generated
    yield
    from test_team_and_reset import _db
    db = _db()
    for e in reversed(GEN_EMAILS):  # leaves first to avoid orphaning tree nodes
        db.users.delete_one({"email": e.lower()})
        db.password_reset_tokens.delete_many({"email": e.lower()})


@pytest.fixture(scope="module")
def registered():
    s = requests.Session()
    p = payload(sponsor_id="ozo10001")  # case-insensitive
    r = s.post(f"{API}/auth/register", json=p)
    assert r.status_code == 200, r.text
    return s, p, r.json()


# Sponsor lookup
class TestSponsorLookup:
    def test_valid(self):
        r = requests.get(f"{API}/auth/sponsor/OZO10001")
        assert r.status_code == 200
        assert r.json() == {"valid": True, "name": "Admin"}

    def test_lowercase(self):
        r = requests.get(f"{API}/auth/sponsor/ozo10001")
        assert r.status_code == 200 and r.json()["valid"] is True

    def test_unknown(self):
        r = requests.get(f"{API}/auth/sponsor/OZO99999999")
        assert r.status_code == 404
        assert r.json()["detail"] == "Sponsor ID not found"


# Register success
class TestRegisterSuccess:
    def test_response(self, registered):
        _, p, d = registered
        assert d["member_id"].startswith("OZO") and d["member_id"][3:].isdigit()
        assert d["sponsor_id"] == "OZO10001"
        assert d["mobile"] == p["mobile"]
        assert d["email"] == p["email"]
        assert "password_hash" not in d

    def test_cookie_and_me(self, registered):
        s, p, d = registered
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 200, r.text
        me = r.json()
        assert me["member_id"] == d["member_id"]
        assert me["mobile"] == p["mobile"]
        assert me["sponsor_id"] == "OZO10001"
        assert "password_hash" not in me

    def test_login_new_user(self, registered):
        _, p, d = registered
        r = requests.post(f"{API}/auth/login", json={"user_id": d["member_id"], "password": p["password"]})
        assert r.status_code == 200
        assert r.json()["member_id"] == d["member_id"]

    def test_sequential_unique_and_chain_sponsor(self, registered):
        _, _, d = registered
        p2 = payload(sponsor_id=d["member_id"])
        r = requests.post(f"{API}/auth/register", json=p2)
        assert r.status_code == 200, r.text
        d2 = r.json()
        assert d2["sponsor_id"] == d["member_id"]
        assert int(d2["member_id"][3:]) > int(d["member_id"][3:])

    def test_mobile_with_91_prefix_normalized(self):
        m = uniq_mobile()
        r = requests.post(f"{API}/auth/register", json=payload(mobile="+91 " + m))
        assert r.status_code == 200, r.text
        assert r.json()["mobile"] == m


# Register validation errors
class TestRegisterValidation:
    def test_invalid_sponsor(self):
        r = requests.post(f"{API}/auth/register", json=payload(sponsor_id="OZO99999999"))
        assert r.status_code == 400 and r.json()["detail"] == "Invalid Sponsor ID"

    def test_missing_sponsor(self):
        p = payload(); p.pop("sponsor_id")
        assert requests.post(f"{API}/auth/register", json=p).status_code == 422

    def test_blank_sponsor(self):
        r = requests.post(f"{API}/auth/register", json=payload(sponsor_id="  "))
        assert r.status_code == 422 and "Sponsor ID is required" in r.text

    @pytest.mark.parametrize("m", ["12345", "5123456789", "98765432101", "abcdefghij"])
    def test_bad_mobile(self, m):
        r = requests.post(f"{API}/auth/register", json=payload(mobile=m))
        assert r.status_code == 422 and "10-digit" in r.text

    def test_terms_false(self):
        r = requests.post(f"{API}/auth/register", json=payload(accept_terms=False))
        assert r.status_code == 422 and "Terms" in r.text

    def test_short_password(self):
        r = requests.post(f"{API}/auth/register", json=payload(password="short"))
        assert r.status_code == 422 and "8 characters" in r.text

    def test_bad_email(self):
        assert requests.post(f"{API}/auth/register", json=payload(email="bad-email")).status_code == 422

    def test_short_name(self):
        assert requests.post(f"{API}/auth/register", json=payload(name=" a ")).status_code == 422

    def test_duplicate_email(self, registered):
        _, p, _ = registered
        r = requests.post(f"{API}/auth/register", json=payload(email=p["email"].upper()))
        assert r.status_code == 400 and r.json()["detail"] == "Email already registered"

    def test_duplicate_mobile(self, registered):
        _, p, _ = registered
        r = requests.post(f"{API}/auth/register", json=payload(mobile=p["mobile"]))
        assert r.status_code == 400 and r.json()["detail"] == "Mobile number already registered"

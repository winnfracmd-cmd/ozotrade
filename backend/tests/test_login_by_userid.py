# Login by User ID regression
import os
import random
import time
import uuid
import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
CREATED = []


def uniq_mobile():
    return random.choice("6789") + str(int(time.time() * 1000))[-5:] + f"{random.randint(0, 9999):04d}"


def register(email=None, name="TEST_ Login User"):
    email = email or f"test_login_{uuid.uuid4().hex[:10]}@example.com"
    mobile = uniq_mobile()
    r = requests.post(f"{API}/auth/register", json={
        "name": name, "sponsor_id": "OZO10001", "email": email, "mobile": mobile,
        "password": "TestPass123", "accept_terms": True, "position": "R"})
    assert r.status_code == 200, r.text
    CREATED.append(email)
    return email, r.json()


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    db_env = {}
    with open("/app/backend/.env") as f:
        for line in f:
            if "=" in line:
                key, value = line.strip().split("=", 1)
                db_env[key] = value.strip('"')
    db = MongoClient(db_env["MONGO_URL"])[db_env["DB_NAME"]]
    for email in reversed(CREATED):
        user = db.users.find_one({"email": email})
        if user:
            db.users.delete_one({"_id": user["_id"]})
        db.login_attempts.delete_many({"identifier": email})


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
        email, d = register()
        r = requests.post(f"{API}/auth/login", json={"user_id": d["member_id"], "password": "TestPass123"})
        assert r.status_code == 200 and r.json()["email"] == email

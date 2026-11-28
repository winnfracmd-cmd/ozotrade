# Dashboard summary: auth gate, income aggregation (types, today IST, total), bot leg counts
import os
import uuid
from datetime import datetime, timedelta, timezone
import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
IST = timezone(timedelta(hours=5, minutes=30))
TAG = f"t_{uuid.uuid4().hex[:8]}"


def _db():
    env = {}
    with open("/app/backend/.env") as f:
        for line in f:
            if "=" in line:
                k, v = line.strip().split("=", 1)
                env[k] = v.strip('"')
    return MongoClient(env["MONGO_URL"])[env["DB_NAME"]]


@pytest.fixture(scope="module")
def db():
    d = _db()
    yield d
    d.incomes.delete_many({"_test": TAG})
    d.bots.delete_many({"_test": TAG})


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    r = s.post(f"{API}/auth/login", json={"user_id": "OZO10009", "password": "Test@1234"})
    if r.status_code != 200:
        pytest.skip(f"login failed {r.status_code} {r.text}")
    return s


def _summary(client):
    r = client.get(f"{API}/dashboard/summary")
    assert r.status_code == 200, r.text
    return r.json()


def test_requires_auth():
    r = requests.get(f"{API}/dashboard/summary")
    assert r.status_code == 401


def test_shape_baseline(client):
    d = _summary(client)
    inc = d["income"]
    for k in ("direct", "matching", "leadership", "recurring", "rank_bonus", "today", "total"):
        assert isinstance(inc[k], int)
    assert inc["currency"] == "INR" and inc["unit"] == "paise"
    assert isinstance(d["bots"]["left_active"], int) and isinstance(d["bots"]["right_active"], int)


def test_income_aggregation(client, db):
    base = _summary(client)["income"]
    now = datetime.now(timezone.utc)
    ist_start = datetime.now(IST).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)
    docs = [
        {"member_id": "OZO10009", "type": "direct", "amount_paise": 150050, "created_at": now},
        {"member_id": "OZO10009", "type": "matching", "amount_paise": 50000, "created_at": now - timedelta(days=3)},
        {"member_id": "OZO10009", "type": "leadership", "amount_paise": 1000, "created_at": ist_start + timedelta(seconds=30)},
        {"member_id": "OZO10009", "type": "recurring", "amount_paise": 700, "created_at": ist_start - timedelta(minutes=1)},
        {"member_id": "OZO10009", "type": "rank_bonus", "amount_paise": 300, "created_at": now - timedelta(days=40)},
        {"member_id": "OZO10009", "type": "bogus", "amount_paise": 99999, "created_at": now},
        {"member_id": "OZO10010", "type": "direct", "amount_paise": 77777, "created_at": now},
    ]
    for x in docs:
        x["_test"] = TAG
    db.incomes.insert_many(docs)
    inc = _summary(client)["income"]
    assert inc["direct"] - base["direct"] == 150050
    assert inc["matching"] - base["matching"] == 50000
    assert inc["leadership"] - base["leadership"] == 1000
    assert inc["recurring"] - base["recurring"] == 700
    assert inc["rank_bonus"] - base["rank_bonus"] == 300
    assert inc["today"] - base["today"] == 151050  # direct now + leadership just after IST midnight
    assert inc["total"] - base["total"] == 202050  # bogus type & other member excluded


def test_bot_leg_counts(client, db):
    base = _summary(client)["bots"]
    docs = [
        {"member_id": "OZO10010", "status": "active"},
        {"member_id": "OZO10010", "status": "expired"},
        {"member_id": "OZO10070", "status": "active"},
        {"member_id": "OZO10009", "status": "active"},  # self - not in any leg
        {"member_id": "OZO10001", "status": "active"},  # outside
    ]
    # deep left-leg member
    deep = db.users.find_one({"parent_id": "OZO10010"}, {"member_id": 1})
    if deep:
        docs.append({"member_id": deep["member_id"], "status": "active"})
    for x in docs:
        x["_test"] = TAG
    db.bots.insert_many(docs)
    b = _summary(client)["bots"]
    assert b["left_active"] - base["left_active"] == (2 if deep else 1)
    assert b["right_active"] - base["right_active"] == 1

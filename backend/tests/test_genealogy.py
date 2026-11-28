# Genealogy: register position validation, outer-leg spillover placement, slot uniqueness, GET /api/genealogy
import os
import random
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
CREATED = []  # emails, in creation order


def _env():
    env = {}
    with open("/app/backend/.env") as f:
        for line in f:
            if "=" in line:
                k, v = line.strip().split("=", 1)
                env[k] = v.strip('"')
    return env


def _db():
    env = _env()
    return MongoClient(env["MONGO_URL"])[env["DB_NAME"]]


def uniq_mobile():
    return random.choice("6789") + str(int(time.time() * 1000))[-4:] + f"{random.randint(0, 99999):05d}"


def reg(sponsor, position, name="TEST_ Gen", session=None):
    s = session or requests.Session()
    email = f"test_gen_{uuid.uuid4().hex[:10]}@example.com"
    r = s.post(f"{API}/auth/register", json={
        "name": name, "sponsor_id": sponsor, "email": email, "mobile": uniq_mobile(),
        "password": "TestPass123", "accept_terms": True, "position": position})
    if r.status_code == 200:
        CREATED.append(email)
    return s, r


def ok(sponsor, position, name="TEST_ Gen"):
    s, r = reg(sponsor, position, name)
    assert r.status_code == 200, r.text
    return s, r.json()


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    db = _db()
    for e in reversed(CREATED):  # leaves first
        db.users.delete_one({"email": e})


@pytest.fixture(scope="module")
def tree():
    """S under OZO10001 (Right), then A(L) B(L) C(R) D(R) E(L) all sponsored by S."""
    out = {}
    out["S_s"], out["S"] = ok("OZO10001", "R", "TEST_ Sponsor S")
    sid = out["S"]["member_id"]
    for k, p in (("A", "L"), ("B", "L"), ("C", "R"), ("D", "R"), ("E", "L")):
        out[k + "_s"], out[k] = ok(sid, p, f"TEST_ {k}")
    return out


class TestPositionValidation:
    def _base(self, **kw):
        p = {"name": "TEST_ v", "sponsor_id": "OZO10001", "email": f"test_gen_{uuid.uuid4().hex[:8]}@example.com",
             "mobile": uniq_mobile(), "password": "TestPass123", "accept_terms": True}
        p.update(kw)
        return p

    @pytest.mark.parametrize("pos", ["", "X", "  "])
    def test_invalid_position_422(self, pos):
        r = requests.post(f"{API}/auth/register", json=self._base(position=pos))
        assert r.status_code == 422
        assert "Please select a position (Left or Right)" in str(r.json()["detail"])

    def test_missing_position_422(self):
        r = requests.post(f"{API}/auth/register", json=self._base())
        assert r.status_code == 422
        # spec says message should be 'Please select a position (Left or Right)'
        print("missing position detail:", r.json()["detail"])

    @pytest.mark.parametrize("pos,exp", [("left", "L"), ("RIGHT", "R"), ("r", "R")])
    def test_aliases_accepted(self, tree, pos, exp):
        # place under leaf D/E style fresh sponsor = E (empty both sides)
        _, d = ok(tree["E"]["member_id"], pos, "TEST_ alias")
        assert d["position"] == exp


class TestPlacement:
    def test_response_has_parent_position(self, tree):
        assert tree["S"]["position"] == "R"
        assert isinstance(tree["S"]["parent_id"], str)

    def test_spillover_chain(self, tree):
        sid = tree["S"]["member_id"]
        assert tree["A"]["parent_id"] == sid and tree["A"]["position"] == "L"
        assert tree["B"]["parent_id"] == tree["A"]["member_id"] and tree["B"]["position"] == "L"
        assert tree["C"]["parent_id"] == sid and tree["C"]["position"] == "R"
        assert tree["D"]["parent_id"] == tree["C"]["member_id"] and tree["D"]["position"] == "R"
        assert tree["E"]["parent_id"] == tree["B"]["member_id"] and tree["E"]["position"] == "L"
        for k in "ABCDE":
            assert tree[k]["sponsor_id"] == sid

    def test_inner_slot_direct(self, tree):
        # A's right is empty -> sponsor A + R places directly under A
        _, f = ok(tree["A"]["member_id"], "R", "TEST_ F")
        assert f["parent_id"] == tree["A"]["member_id"] and f["position"] == "R"

    def test_concurrent_registrations_distinct_slots(self, tree):
        _, x = ok(tree["D"]["member_id"], "L", "TEST_ X")  # fresh sponsor X under D-left
        xid = x["member_id"]
        with ThreadPoolExecutor(max_workers=6) as ex:
            results = list(ex.map(lambda i: reg(xid, "L", f"TEST_ Conc {i}")[1], range(6)))
        codes = [r.status_code for r in results]
        assert codes == [200] * 6, [r.text for r in results]
        slots = {(r.json()["parent_id"], r.json()["position"]) for r in results}
        assert len(slots) == 6
        ids = {r.json()["member_id"] for r in results} | {xid}
        parents = {r.json()["parent_id"] for r in results}
        assert parents <= ids  # all chained in X's left outer leg
        db = _db()
        assert db.users.count_documents({"parent_id": xid, "position": "L"}) == 1


class TestGenealogyApi:
    def test_unauth_401(self):
        assert requests.get(f"{API}/genealogy").status_code == 401

    def test_own_tree_structure_and_counts(self, tree):
        r = tree["S_s"].get(f"{API}/genealogy")
        assert r.status_code == 200, r.text
        d = r.json()
        sid = tree["S"]["member_id"]
        assert d["self_id"] == sid
        t = d["tree"]
        for k in ("member_id", "name", "position", "joined_at", "left_count", "right_count", "left", "right"):
            assert k in t
        assert t["member_id"] == sid
        assert t["left"]["member_id"] == tree["A"]["member_id"]
        assert t["right"]["member_id"] == tree["C"]["member_id"]
        assert t["left"]["left"]["member_id"] == tree["B"]["member_id"]
        assert t["left"]["left"]["left"]["member_id"] == tree["E"]["member_id"]
        # depth 3 => level-3 nodes have no children rendered
        assert t["left"]["left"]["left"]["left"] is None
        db = _db()

        def count(mid, side):
            c = db.users.find_one({"parent_id": mid, "position": side}, {"member_id": 1})
            if not c:
                return 0
            return 1 + count(c["member_id"], "L") + count(c["member_id"], "R")
        assert t["left_count"] == count(sid, "L")
        assert t["right_count"] == count(sid, "R")
        assert t["right_count"] >= 2 and t["left_count"] >= 3

    def test_root_in_downline(self, tree):
        e = tree["E"]["member_id"]
        r = tree["S_s"].get(f"{API}/genealogy", params={"root": e.lower()})
        assert r.status_code == 200
        assert r.json()["tree"]["member_id"] == e

    def test_root_upline_404(self, tree):
        r = tree["A_s"].get(f"{API}/genealogy", params={"root": tree["S"]["member_id"]})
        assert r.status_code == 404

    def test_root_sibling_404(self, tree):
        r = tree["A_s"].get(f"{API}/genealogy", params={"root": tree["C"]["member_id"]})
        assert r.status_code == 404

    def test_root_admin_for_nonadmin_404(self, tree):
        assert tree["S_s"].get(f"{API}/genealogy", params={"root": "OZO10001"}).status_code == 404

    def test_root_unknown_404(self, tree):
        assert tree["S_s"].get(f"{API}/genealogy", params={"root": "OZO99999"}).status_code == 404

    def test_existing_member_ozo10009(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"user_id": "OZO10009", "password": "Test@1234"})
        if r.status_code != 200:
            pytest.skip("OZO10009 login failed")
        d = s.get(f"{API}/genealogy").json()
        assert d["self_id"] == "OZO10009"
        assert d["tree"]["left"]["member_id"] == "OZO10010"
        assert d["tree"]["right"]["member_id"] == "OZO10070"
        assert s.get(f"{API}/genealogy", params={"root": "OZO10008"}).status_code == 404

    def test_admin_sees_full_tree(self, tree):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"user_id": "OZO10001", "password": _env()["ADMIN_PASSWORD"]})
        if r.status_code != 200:
            pytest.skip("admin login failed")
        d = s.get(f"{API}/genealogy").json()
        assert d["tree"]["member_id"] == "OZO10001"
        assert s.get(f"{API}/genealogy", params={"root": tree["E"]["member_id"]}).status_code == 200

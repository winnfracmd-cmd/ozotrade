# Helper: create/cleanup a TEST_ sponsor with 6 children for UI testing (python ui_seed_helper.py create|cleanup)
import json, sys, uuid, random, time, requests
from test_team_and_reset import API, uniq_mobile, _db

F = "/tmp/ui_seed.json"
if sys.argv[1] == "create":
    emails = []
    def reg(sp, name):
        e = f"test_ui_{uuid.uuid4().hex[:10]}@example.com"
        r = requests.post(f"{API}/auth/register", json={"name": name, "sponsor_id": sp, "email": e, "mobile": uniq_mobile(), "password": "TestPass123", "accept_terms": True})
        r.raise_for_status(); emails.append(e); return r.json()
    lead = reg("OZO10001", "TEST_ UI Lead")
    for i in range(6):
        reg(lead["member_id"], f"TEST_ UI Kid {i}"); time.sleep(0.05)
    empty = reg("OZO10001", "TEST_ UI Empty")
    rs = reg("OZO10001", "TEST_ UI Reset")
    json.dump({"emails": emails, "lead": emails[0], "lead_id": lead["member_id"], "empty": empty["email"], "reset": rs["email"]}, open(F, "w"))
    print(open(F).read())
elif sys.argv[1] == "token":
    d = json.load(open(F))
    print(_db().password_reset_tokens.find_one({"email": d["reset"]}, sort=[("created_at", -1)])["token"])
else:
    d = json.load(open(F)); db = _db()
    for e in d["emails"]:
        db.users.delete_one({"email": e}); db.password_reset_tokens.delete_many({"email": e}); db.login_attempts.delete_many({"identifier": e})
    print("cleaned", len(d["emails"]))

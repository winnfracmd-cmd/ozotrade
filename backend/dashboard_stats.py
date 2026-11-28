from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List

INCOME_TYPES = ("direct", "matching", "leadership", "recurring", "rank_bonus")
IST = timezone(timedelta(hours=5, minutes=30))


async def ensure_indexes(db) -> None:
    await db.incomes.create_index([("member_id", 1), ("created_at", -1)])
    await db.bots.create_index([("member_id", 1), ("status", 1)])


async def income_summary(db, member_id: str) -> Dict[str, Any]:
    """Totals in paise per income type, plus today's (IST) and overall totals."""
    start_today = datetime.now(IST).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)
    pipeline = [
        {"$match": {"member_id": member_id, "type": {"$in": list(INCOME_TYPES)}}},
        {"$group": {
            "_id": "$type",
            "total": {"$sum": "$amount_paise"},
            "today": {"$sum": {"$cond": [{"$gte": ["$created_at", start_today]}, "$amount_paise", 0]}},
        }},
    ]
    rows = {r["_id"]: r async for r in db.incomes.aggregate(pipeline)}
    by_type = {t: int(rows.get(t, {}).get("total", 0)) for t in INCOME_TYPES}
    return {
        **by_type,
        "today": int(sum(r.get("today", 0) for r in rows.values())),
        "total": int(sum(by_type.values())),
        "currency": "INR",
        "unit": "paise",
    }


async def _leg_ids(db, member_id: str, side: str) -> List[str]:
    pipeline = [
        {"$match": {"parent_id": member_id, "position": side}},
        {"$graphLookup": {"from": "users", "startWith": "$member_id", "connectFromField": "member_id",
                          "connectToField": "parent_id", "as": "down"}},
        {"$project": {"_id": 0, "ids": {"$concatArrays": [["$member_id"], "$down.member_id"]}}},
    ]
    res = await db.users.aggregate(pipeline).to_list(1)
    return res[0]["ids"] if res else []


async def bot_summary(db, member_id: str) -> Dict[str, int]:
    out = {}
    for side, key in (("L", "left_active"), ("R", "right_active")):
        ids = await _leg_ids(db, member_id, side)
        out[key] = await db.bots.count_documents({"member_id": {"$in": ids}, "status": "active"}) if ids else 0
    return out

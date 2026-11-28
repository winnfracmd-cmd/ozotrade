import asyncio
from typing import Any, Dict, Optional
from pymongo.errors import DuplicateKeyError

SIDES = ("L", "R")


async def ensure_indexes(db) -> None:
    await db.users.create_index("parent_id")
    await db.users.create_index(
        [("parent_id", 1), ("position", 1)], unique=True, name="unique_slot",
        partialFilterExpression={"parent_id": {"$type": "string"}},
    )


async def child_of(db, parent_id: str, side: str, projection=None) -> Optional[Dict[str, Any]]:
    return await db.users.find_one({"parent_id": parent_id, "position": side}, projection or {"_id": 0, "member_id": 1})


async def extreme_parent(db, start_id: str, side: str) -> str:
    node = start_id
    while True:
        child = await child_of(db, node, side)
        if not child:
            return node
        node = child["member_id"]


async def insert_placed(db, user_doc: Dict[str, Any], sponsor_id: str, side: str):
    """Insert user at the bottom of the sponsor's outer leg on `side`; retries on slot races."""
    for _ in range(8):
        parent = await extreme_parent(db, sponsor_id, side)
        try:
            return await db.users.insert_one({**user_doc, "parent_id": parent, "position": side})
        except DuplicateKeyError as e:
            if "unique_slot" not in str(e):
                raise
            await asyncio.sleep(0.05)
    raise RuntimeError("Could not find a free placement slot")


async def leg_count(db, member_id: str, side: str) -> int:
    pipeline = [
        {"$match": {"parent_id": member_id, "position": side}},
        {"$graphLookup": {"from": "users", "startWith": "$member_id", "connectFromField": "member_id",
                          "connectToField": "parent_id", "as": "down"}},
        {"$project": {"_id": 0, "n": {"$add": [1, {"$size": "$down"}]}}},
    ]
    res = await db.users.aggregate(pipeline).to_list(1)
    return res[0]["n"] if res else 0


async def in_downline(db, root_id: str, target_id: str) -> bool:
    node = target_id
    for _ in range(10000):
        if node == root_id:
            return True
        doc = await db.users.find_one({"member_id": node}, {"_id": 0, "parent_id": 1})
        if not doc or not doc.get("parent_id"):
            return False
        node = doc["parent_id"]
    return False


NODE_FIELDS = {"_id": 0, "member_id": 1, "name": 1, "sponsor_id": 1, "position": 1, "created_at": 1}


async def build_tree(db, doc: Dict[str, Any], depth: int) -> Dict[str, Any]:
    node = {
        "member_id": doc["member_id"],
        "name": doc.get("name", ""),
        "sponsor_id": doc.get("sponsor_id"),
        "position": doc.get("position"),
        "joined_at": doc["created_at"].isoformat() + ("" if doc["created_at"].tzinfo else "+00:00") if doc.get("created_at") else None,
        "left_count": await leg_count(db, doc["member_id"], "L"),
        "right_count": await leg_count(db, doc["member_id"], "R"),
        "left": None,
        "right": None,
    }
    if depth > 0:
        for side, key in (("L", "left"), ("R", "right")):
            child = await child_of(db, doc["member_id"], side, NODE_FIELDS)
            if child:
                node[key] = await build_tree(db, child, depth - 1)
    return node


async def backfill_placements(db) -> int:
    placed = 0
    async for u in db.users.find({"sponsor_id": {"$exists": True}, "parent_id": {"$exists": False}},
                                 {"_id": 1, "sponsor_id": 1}).sort("created_at", 1):
        for _ in range(8):
            parent = await extreme_parent(db, u["sponsor_id"], "L")
            try:
                await db.users.update_one({"_id": u["_id"]}, {"$set": {"parent_id": parent, "position": "L"}})
                placed += 1
                break
            except DuplicateKeyError:
                await asyncio.sleep(0.05)
    return placed

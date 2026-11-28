from dotenv import load_dotenv
from pathlib import Path

# CRITICAL: Load environment variables FIRST before any other imports
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, BackgroundTasks
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pydantic import BaseModel, Field, ConfigDict, EmailStr, field_validator
import re
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone, timedelta
from bson import ObjectId
import genealogy
import dashboard_stats
from email_service import send_reset_email, send_user_id_email
from auth_utils import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    get_current_user,
    check_brute_force,
    record_failed_login,
    clear_failed_attempts,
    generate_reset_token
)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ============= Pydantic Models =============

class UserRegister(BaseModel):
    name: str
    sponsor_id: str
    email: EmailStr
    mobile: str
    password: str
    position: Optional[Any] = Field(default=None, validate_default=True)
    accept_terms: bool

    @field_validator("position", mode="before")
    @classmethod
    def _position(cls, v):
        v = {"L": "L", "LEFT": "L", "R": "R", "RIGHT": "R"}.get(v.strip().upper() if isinstance(v, str) else "")
        if not v:
            raise ValueError("Please select a position (Left or Right)")
        return v

    @field_validator("name")
    @classmethod
    def _name(cls, v):
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Please enter your full name")
        return v

    @field_validator("sponsor_id")
    @classmethod
    def _sponsor(cls, v):
        v = v.strip().upper()
        if not v:
            raise ValueError("Sponsor ID is required")
        return v

    @field_validator("mobile")
    @classmethod
    def _mobile(cls, v):
        v = re.sub(r"\D", "", v)
        if len(v) == 12 and v.startswith("91"):
            v = v[2:]
        if not re.fullmatch(r"[6-9]\d{9}", v):
            raise ValueError("Enter a valid 10-digit Indian mobile number")
        return v

    @field_validator("password")
    @classmethod
    def _password(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

    @field_validator("accept_terms")
    @classmethod
    def _terms(cls, v):
        if not v:
            raise ValueError("You must accept the Terms & Conditions")
        return v


async def sync_member_counter() -> None:
    """Keep the counter ahead of every User ID already issued so IDs are never reused."""
    top = 0
    async for u in db.users.find({"member_id": {"$regex": "^OZO\\d+$"}}, {"_id": 0, "member_id": 1}):
        top = max(top, int(u["member_id"][3:]) - 10000)
    await db.counters.update_one({"_id": "member_id"}, {"$max": {"seq": top}}, upsert=True)


async def generate_member_id() -> str:
    doc = await db.counters.find_one_and_update(
        {"_id": "member_id"}, {"$inc": {"seq": 1}}, upsert=True, return_document=ReturnDocument.AFTER
    )
    return f"OZO{10000 + doc['seq']}"

class UserLogin(BaseModel):
    user_id: str
    password: str

    @field_validator("user_id")
    @classmethod
    def _uid(cls, v):
        v = v.strip().upper()
        if not v:
            raise ValueError("User ID is required")
        return v

class ForgotPassword(BaseModel):
    email: EmailStr

class ForgotUserId(BaseModel):
    identifier: str


async def email_allowed(kind: str, user_id) -> bool:
    since = datetime.now(timezone.utc) - timedelta(minutes=15)
    if await db.email_log.count_documents({"kind": kind, "user_id": user_id, "created_at": {"$gte": since}}) >= 3:
        return False
    await db.email_log.insert_one({"kind": kind, "user_id": user_id, "created_at": datetime.now(timezone.utc)})
    return True


async def _safe_send(fn, **kwargs):
    try:
        await fn(**kwargs)
    except HTTPException as e:
        logger.error(f"Email not sent: {e.detail}")


class ResetPassword(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def _pw(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str


# ============= Startup Event: Admin Seeding & Indexes =============

@app.on_event("startup")
async def startup_db():
    """Initialize database indexes and seed admin user"""
    try:
        # Create indexes
        await db.users.create_index("email", unique=True)
        await db.password_reset_tokens.create_index("expires_at", expireAfterSeconds=0)
        await db.login_attempts.create_index("identifier")
        await db.users.create_index("member_id", unique=True, sparse=True)
        await db.users.create_index("mobile", unique=True, sparse=True)
        await db.email_log.create_index("created_at", expireAfterSeconds=86400)
        logger.info("Database indexes created successfully")
        
        # Seed admin user - REQUIRE strong password from environment
        admin_email = os.environ.get("ADMIN_EMAIL")
        admin_password = os.environ.get("ADMIN_PASSWORD")
        
        if not admin_email or not admin_password:
            logger.warning("ADMIN_EMAIL or ADMIN_PASSWORD not set - skipping admin seed")
        else:
            # Validate password strength
            if len(admin_password) < 8:
                logger.error("ADMIN_PASSWORD must be at least 8 characters - admin not created")
            else:
                admin_email = admin_email.lower()
                existing_admin = await db.users.find_one({"email": admin_email})
                
                if existing_admin is None:
                    # Create new admin
                    hashed = hash_password(admin_password)
                    await db.users.insert_one({
                        "email": admin_email,
                        "password_hash": hashed,
                        "name": "Admin",
                        "role": "admin",
                        "member_id": await generate_member_id(),
                        "created_at": datetime.now(timezone.utc)
                    })
                    logger.info(f"Admin user created: {admin_email}")

        async for u in db.users.find({"member_id": {"$exists": False}}, {"_id": 1}).sort("created_at", 1):
            await db.users.update_one({"_id": u["_id"]}, {"$set": {"member_id": await generate_member_id()}})
        await sync_member_counter()
        await genealogy.ensure_indexes(db)
        await dashboard_stats.ensure_indexes(db)
        placed = await genealogy.backfill_placements(db)
        if placed:
            logger.info(f"Backfilled genealogy placement for {placed} users (left leg)")
        
        # Update test credentials file - DO NOT write passwords to disk
        try:
            with open("/app/memory/test_credentials.md", "w") as f:
                f.write("# Test Credentials for OZO TRADE\n\n")
                f.write("## Admin Account\n")
                if admin_email:
                    f.write(f"- **Email**: {admin_email}\n")
                    f.write("- **Password**: (Set in backend/.env ADMIN_PASSWORD)\n")
                    f.write("- **Role**: admin\n")
                    f.write("- **User ID (login ID + root Sponsor ID)**: OZO10001\n\n")
                else:
                    f.write("- **Status**: Not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env\n\n")
                f.write("## Auth Endpoints\n")
                f.write("- POST /api/auth/register\n")
                f.write("- POST /api/auth/login\n")
                f.write("- POST /api/auth/logout\n")
                f.write("- GET /api/auth/me\n")
                f.write("- POST /api/auth/refresh\n")
                f.write("- POST /api/auth/forgot-password\n")
                f.write("- POST /api/auth/reset-password\n\n")
                f.write("## Security Note\n")
                f.write("- Passwords are NEVER written to this file\n")
                f.write("- Check backend/.env for actual credentials (keep secure!)\n")
            
            logger.info("Test credentials file updated")
        except Exception as e:
            logger.error(f"Failed to write test credentials file: {e}")
        
    except Exception as e:
        logger.error(f"Startup error: {e}")


# ============= Auth Routes =============

@api_router.post("/auth/register")
async def register(user: UserRegister, request: Request, response: Response) -> Dict[str, Any]:
    """Register a new user"""
    try:
        # Normalize email
        email = user.email.lower()
        
        if await db.users.find_one({"email": email}, {"_id": 1}):
            raise HTTPException(status_code=400, detail="Email already registered")
        if await db.users.find_one({"mobile": user.mobile}, {"_id": 1}):
            raise HTTPException(status_code=400, detail="Mobile number already registered")
        sponsor = await db.users.find_one({"member_id": user.sponsor_id}, {"_id": 1, "member_id": 1})
        if not sponsor:
            raise HTTPException(status_code=400, detail="Invalid Sponsor ID")

        member_id = await generate_member_id()
        user_doc = {
            "email": email,
            "password_hash": hash_password(user.password),
            "name": user.name,
            "mobile": user.mobile,
            "member_id": member_id,
            "sponsor_id": sponsor["member_id"],
            "terms_accepted_at": datetime.now(timezone.utc),
            "role": "user",
            "created_at": datetime.now(timezone.utc)
        }
        for _ in range(5):
            try:
                result = await genealogy.insert_placed(db, user_doc, sponsor["member_id"], user.position)
                break
            except DuplicateKeyError as e:
                if "member_id" not in str(e):
                    raise HTTPException(status_code=400, detail="Email or mobile number already registered")
                await sync_member_counter()
                member_id = await generate_member_id()
                user_doc["member_id"] = member_id
        else:
            raise HTTPException(status_code=500, detail="Could not generate a unique User ID. Please try again.")
        placed = await db.users.find_one({"_id": result.inserted_id}, {"_id": 0, "parent_id": 1, "position": 1})
        user_id = str(result.inserted_id)
        
        # Create tokens
        access_token = create_access_token(user_id, email)
        refresh_token = create_refresh_token(user_id)
        
        # Set httpOnly cookies
        response.set_cookie(
            key="access_token",
            value=access_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=900,  # 15 minutes
            path="/"
        )
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=604800,  # 7 days
            path="/"
        )
        
        # Return user data
        return {
            "_id": user_id,
            "email": email,
            "name": user.name,
            "mobile": user.mobile,
            "member_id": member_id,
            "sponsor_id": sponsor["member_id"],
            "parent_id": placed["parent_id"],
            "position": placed["position"],
            "role": "user"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail="Registration failed")


@api_router.post("/auth/login")
async def login(credentials: UserLogin, request: Request, response: Response) -> Dict[str, Any]:
    """Login with User ID and password"""
    try:
        identifier = credentials.user_id
        await check_brute_force(db, identifier)
        user = await db.users.find_one({"member_id": identifier})
        if not user:
            await record_failed_login(db, identifier)
            raise HTTPException(status_code=401, detail="Invalid User ID or password")
        email = user["email"]
        
        # Verify password
        if not verify_password(credentials.password, user["password_hash"]):
            await record_failed_login(db, identifier)
            raise HTTPException(status_code=401, detail="Invalid User ID or password")
        
        # Clear failed attempts
        await clear_failed_attempts(db, identifier)
        
        # Create tokens
        user_id = str(user["_id"])
        access_token = create_access_token(user_id, email)
        refresh_token = create_refresh_token(user_id)
        
        # Set httpOnly cookies
        response.set_cookie(
            key="access_token",
            value=access_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=900,
            path="/"
        )
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=604800,
            path="/"
        )
        
        # Return user data
        return {
            "_id": user_id,
            "email": user["email"],
            "name": user.get("name", ""),
            "member_id": user.get("member_id"),
            "mobile": user.get("mobile"),
            "sponsor_id": user.get("sponsor_id"),
            "role": user.get("role", "user")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}")
        raise HTTPException(status_code=500, detail="Login failed")


@api_router.get("/auth/sponsor/{sponsor_id}")
async def check_sponsor(sponsor_id: str) -> Dict[str, Any]:
    sponsor = await db.users.find_one({"member_id": sponsor_id.strip().upper()}, {"_id": 0, "name": 1})
    if not sponsor:
        raise HTTPException(status_code=404, detail="Sponsor ID not found")
    return {"valid": True, "name": sponsor.get("name", "").split(" ")[0]}


@api_router.get("/team")
async def my_team(request: Request) -> Dict[str, Any]:
    me = await get_current_user(request, db)
    if not me.get("member_id"):
        return {"count": 0, "members": []}
    cursor = db.users.find(
        {"sponsor_id": me["member_id"]},
        {"_id": 0, "name": 1, "member_id": 1, "created_at": 1}
    ).sort("created_at", -1)
    members = [
        {"name": m.get("name", ""), "member_id": m.get("member_id"),
         "joined_at": m["created_at"].replace(tzinfo=timezone.utc).isoformat() if m.get("created_at") else None}
        async for m in cursor
    ]
    return {"count": len(members), "members": members}


@api_router.get("/dashboard/summary")
async def dashboard_summary(request: Request) -> Dict[str, Any]:
    me = await get_current_user(request, db)
    mid = me.get("member_id")
    if not mid:
        raise HTTPException(status_code=404, detail="No member profile")
    return {
        "income": await dashboard_stats.income_summary(db, mid),
        "bots": await dashboard_stats.bot_summary(db, mid),
    }


@api_router.get("/genealogy")
async def genealogy_tree(request: Request, root: Optional[str] = None, depth: int = 3) -> Dict[str, Any]:
    me = await get_current_user(request, db)
    my_id = me.get("member_id")
    if not my_id:
        raise HTTPException(status_code=404, detail="No genealogy for this account")
    root_id = (root or my_id).strip().upper()
    if root_id != my_id and not await genealogy.in_downline(db, my_id, root_id):
        raise HTTPException(status_code=404, detail="Member not found in your genealogy")
    doc = await db.users.find_one({"member_id": root_id}, genealogy.NODE_FIELDS)
    if not doc:
        raise HTTPException(status_code=404, detail="Member not found in your genealogy")
    tree = await genealogy.build_tree(db, doc, max(1, min(depth, 3)))
    return {"self_id": my_id, "tree": tree}


@api_router.get("/auth/me")
async def get_me(request: Request) -> Dict[str, Any]:
    """Get current authenticated user"""
    user = await get_current_user(request, db)
    return user


@api_router.post("/auth/logout")
async def logout(response: Response) -> Dict[str, str]:
    """Logout user and clear cookies"""
    response.delete_cookie(key="access_token", path="/")
    response.delete_cookie(key="refresh_token", path="/")
    return {"message": "Logged out successfully"}


@api_router.post("/auth/refresh")
async def refresh_token(request: Request, response: Response) -> Dict[str, str]:
    """Refresh access token using refresh token"""
    import jwt
    from auth_utils import get_jwt_secret, JWT_ALGORITHM
    
    refresh = request.cookies.get("refresh_token")
    if not refresh:
        raise HTTPException(status_code=401, detail="No refresh token")
    
    try:
        payload = jwt.decode(refresh, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        
        # Get user
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        # Create new access token
        user_id = str(user["_id"])
        new_access_token = create_access_token(user_id, user["email"])
        
        # Set new cookie
        response.set_cookie(
            key="access_token",
            value=new_access_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=900,
            path="/"
        )
        
        return {"message": "Token refreshed"}
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Refresh token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


@api_router.post("/auth/forgot-password")
async def forgot_password(data: ForgotPassword, background_tasks: BackgroundTasks) -> Dict[str, str]:
    """Request password reset token"""
    email = data.email.lower()
    
    # Find user
    user = await db.users.find_one({"email": email})
    if not user:
        # Don't reveal if email exists
        return {"message": "If the email exists, a reset link has been sent"}
    
    # Generate token
    token = generate_reset_token()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    
    # Store token
    await db.password_reset_tokens.insert_one({
        "token": token,
        "user_id": user["_id"],
        "email": email,
        "expires_at": expires_at,
        "used": False,
        "created_at": datetime.now(timezone.utc)
    })
    
    if await email_allowed("reset", user["_id"]):
        background_tasks.add_task(_safe_send, send_reset_email, to=email, name=user.get("name", ""), member_id=user.get("member_id"), token=token)
    
    return {"message": "If the email exists, a reset link has been sent"}


@api_router.post("/auth/forgot-user-id")
async def forgot_user_id(data: ForgotUserId, background_tasks: BackgroundTasks) -> Dict[str, str]:
    generic = {"message": "If an account matches, your User ID has been sent to the registered email"}
    raw = data.identifier.strip()
    if "@" in raw:
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", raw):
            raise HTTPException(status_code=400, detail="Enter your registered email or 10-digit mobile number")
        query = {"email": raw.lower()}
    else:
        digits = re.sub(r"\D", "", raw)
        if len(digits) == 12 and digits.startswith("91"):
            digits = digits[2:]
        if not re.fullmatch(r"[6-9]\d{9}", digits):
            raise HTTPException(status_code=400, detail="Enter your registered email or 10-digit mobile number")
        query = {"mobile": digits}
    user = await db.users.find_one(query, {"_id": 1, "email": 1, "name": 1, "member_id": 1})
    if user and user.get("member_id") and await email_allowed("user_id", user["_id"]):
        background_tasks.add_task(_safe_send, send_user_id_email, to=user["email"], name=user.get("name", ""), member_id=user["member_id"])
    return generic


@api_router.post("/auth/reset-password")
async def reset_password(data: ResetPassword) -> Dict[str, str]:
    """Reset password using token"""
    # Find token
    token_doc = await db.password_reset_tokens.find_one({"token": data.token})
    
    if not token_doc:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    
    # Check if used
    if token_doc.get("used"):
        raise HTTPException(status_code=400, detail="Token already used")
    
    # Check expiry
    expires_at = token_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Token expired")
    
    # Update password
    new_hash = hash_password(data.new_password)
    await db.users.update_one(
        {"_id": token_doc["user_id"]},
        {"$set": {"password_hash": new_hash}}
    )
    
    # Mark token as used
    await db.password_reset_tokens.update_many(
        {"user_id": token_doc["user_id"], "used": False},
        {"$set": {"used": True}}
    )
    
    return {"message": "Password reset successfully"}


# ============= Status Routes =============

@api_router.get("/")
async def root() -> Dict[str, str]:
    return {"message": "OZO TRADE API v1.0"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate) -> StatusCheck:
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks() -> List[Dict[str, Any]]:
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


# ============= Include Router & Middleware =============

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client() -> None:
    client.close()
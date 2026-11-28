from dotenv import load_dotenv
from pathlib import Path

# CRITICAL: Load environment variables FIRST before any other imports
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone, timedelta
from bson import ObjectId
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
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ForgotPassword(BaseModel):
    email: EmailStr

class ResetPassword(BaseModel):
    token: str
    new_password: str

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
                        "created_at": datetime.now(timezone.utc)
                    })
                    logger.info(f"Admin user created: {admin_email}")
                elif not verify_password(admin_password, existing_admin["password_hash"]):
                    # Update admin password if changed in .env
                    await db.users.update_one(
                        {"email": admin_email},
                        {"$set": {"password_hash": hash_password(admin_password)}}
                    )
                    logger.info(f"Admin password updated: {admin_email}")
        
        # Update test credentials file - DO NOT write passwords to disk
        try:
            with open("/app/memory/test_credentials.md", "w") as f:
                f.write("# Test Credentials for OZO TRADE\\n\\n")
                f.write("## Admin Account\\n")
                if admin_email:
                    f.write(f"- **Email**: {admin_email}\\n")
                    f.write("- **Password**: (Set in backend/.env ADMIN_PASSWORD)\\n")
                    f.write("- **Role**: admin\\n\\n")
                else:
                    f.write("- **Status**: Not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env\\n\\n")
                f.write("## Auth Endpoints\\n")
                f.write("- POST /api/auth/register\\n")
                f.write("- POST /api/auth/login\\n")
                f.write("- POST /api/auth/logout\\n")
                f.write("- GET /api/auth/me\\n")
                f.write("- POST /api/auth/refresh\\n")
                f.write("- POST /api/auth/forgot-password\\n")
                f.write("- POST /api/auth/reset-password\\n\\n")
                f.write("## Security Note\\n")
                f.write("- Passwords are NEVER written to this file\\n")
                f.write("- Check backend/.env for actual credentials (keep secure!)\\n")
            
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
        
        # Check if user already exists
        existing = await db.users.find_one({"email": email})
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Hash password
        hashed = hash_password(user.password)
        
        # Insert user
        user_doc = {
            "email": email,
            "password_hash": hashed,
            "name": user.name,
            "role": "user",
            "created_at": datetime.now(timezone.utc)
        }
        result = await db.users.insert_one(user_doc)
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
            "role": "user"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail="Registration failed")


@api_router.post("/auth/login")
async def login(credentials: UserLogin, request: Request, response: Response) -> Dict[str, Any]:
    """Login with email and password"""
    try:
        # Normalize email
        email = credentials.email.lower()
        
        # For brute force protection, use email only to work behind K8s ingress/proxy
        # (client IP rotates across load balancer pods)
        identifier = email
        
        # Check brute force protection
        await check_brute_force(db, identifier)
        
        # Find user
        user = await db.users.find_one({"email": email})
        if not user:
            await record_failed_login(db, identifier)
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Verify password
        if not verify_password(credentials.password, user["password_hash"]):
            await record_failed_login(db, identifier)
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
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
            "role": user.get("role", "user")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}")
        raise HTTPException(status_code=500, detail="Login failed")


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
async def forgot_password(data: ForgotPassword) -> Dict[str, str]:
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
    
    # Log reset link (in production, send via email)
    reset_link = f"{os.environ.get('FRONTEND_URL', 'http://localhost:3000')}/reset-password?token={token}"
    logger.info(f"Password reset link: {reset_link}")
    
    return {"message": "If the email exists, a reset link has been sent"}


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
    await db.password_reset_tokens.update_one(
        {"token": data.token},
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
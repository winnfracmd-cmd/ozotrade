import os
import jwt
import bcrypt
import secrets
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any
from fastapi import HTTPException, Request
from bson import ObjectId

JWT_ALGORITHM = "HS256"

def get_jwt_secret() -> str:
    """Get JWT secret from environment"""
    secret = os.environ.get("JWT_SECRET")
    if not secret:
        raise ValueError("JWT_SECRET not found in environment")
    return secret

# Password Hashing Functions
def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

# JWT Token Functions
def create_access_token(user_id: str, email: str) -> str:
    """Create JWT access token (15 min expiry)"""
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=15),
        "type": "access"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    """Create JWT refresh token (7 days expiry)"""
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

# Auth Helper
async def get_current_user(request: Request, db) -> Dict[str, Any]:
    """
    Extract and verify JWT token from httpOnly cookie or Authorization header.
    Returns user dict if valid, raises HTTPException otherwise.
    """
    # Try cookie first
    token = request.cookies.get("access_token")
    
    # Fallback to Authorization header
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        # Decode and verify token
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        
        # Get user from database
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        # Convert ObjectId to string and remove password
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        
        return user
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    except Exception:
        # Don't expose internal errors
        raise HTTPException(status_code=401, detail="Authentication failed")

# Brute Force Protection
async def check_brute_force(db, identifier: str, max_attempts: int = 5, lockout_minutes: int = 15) -> None:
    """
    Check if account is locked due to too many failed login attempts.
    identifier should be email address.
    Resets counter after lockout period expires.
    """
    attempts_doc = await db.login_attempts.find_one({"identifier": identifier})
    
    if attempts_doc:
        attempts = attempts_doc.get("attempts", 0)
        last_attempt = attempts_doc.get("last_attempt")
        
        if attempts >= max_attempts:
            if isinstance(last_attempt, str):
                last_attempt = datetime.fromisoformat(last_attempt)
            if last_attempt.tzinfo is None:
                last_attempt = last_attempt.replace(tzinfo=timezone.utc)
            
            lockout_until = last_attempt + timedelta(minutes=lockout_minutes)
            
            # Check if lockout period has expired
            if datetime.now(timezone.utc) >= lockout_until:
                # Lockout expired - reset counter (soft reset, don't delete)
                await db.login_attempts.update_one(
                    {"identifier": identifier},
                    {"$set": {"attempts": 0, "last_attempt": datetime.now(timezone.utc)}}
                )
                return
            
            # Still locked out
            minutes_left = int((lockout_until - datetime.now(timezone.utc)).total_seconds() / 60) + 1
            raise HTTPException(
                status_code=429,
                detail=f"Too many failed attempts. Try again in {minutes_left} minutes."
            )

async def record_failed_login(db, identifier: str) -> None:
    """Record a failed login attempt"""
    await db.login_attempts.update_one(
        {"identifier": identifier},
        {
            "$inc": {"attempts": 1},
            "$set": {"last_attempt": datetime.now(timezone.utc)}
        },
        upsert=True
    )

async def clear_failed_attempts(db, identifier: str) -> None:
    """Clear failed login attempts after successful login"""
    await db.login_attempts.delete_one({"identifier": identifier})

# Password Reset Token
def generate_reset_token() -> str:
    """Generate a secure password reset token"""
    return secrets.token_urlsafe(32)

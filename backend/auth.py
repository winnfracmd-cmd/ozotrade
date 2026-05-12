from fastapi import HTTPException, Request, Cookie
from typing import Optional, Dict, Any
import httpx
from datetime import datetime, timedelta, timezone
from motor.motor_asyncio import AsyncIOMotorDatabase
import uuid

class AuthService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.emergent_auth_url = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"
    
    async def exchange_session_id(self, session_id: str) -> Dict[str, Any]:
        """Exchange session_id for user data and session_token"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.emergent_auth_url,
                headers={"X-Session-ID": session_id}
            )
            
            if response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session_id")
            
            return response.json()
    
    async def create_or_update_user(self, user_data: Dict[str, Any]) -> str:
        """Create new user or update existing user, return user_id"""
        email = user_data["email"]
        
        # Check if user exists
        existing_user = await self.db.users.find_one(
            {"email": email},
            {"_id": 0}
        )
        
        if existing_user:
            # Update user data
            await self.db.users.update_one(
                {"email": email},
                {"$set": {
                    "name": user_data["name"],
                    "picture": user_data.get("picture")
                }}
            )
            return existing_user["user_id"]
        else:
            # Create new user
            user_id = f"user_{uuid.uuid4().hex[:12]}"
            await self.db.users.insert_one({
                "user_id": user_id,
                "email": email,
                "name": user_data["name"],
                "picture": user_data.get("picture"),
                "created_at": datetime.now(timezone.utc)
            })
            return user_id
    
    async def create_session(self, user_id: str, session_token: str) -> None:
        """Store session in database"""
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        await self.db.user_sessions.insert_one({
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": expires_at,
            "created_at": datetime.now(timezone.utc)
        })
    
    async def get_user_from_session(self, session_token: str) -> Optional[Dict[str, Any]]:
        """Validate session and return user data"""
        if not session_token:
            return None
        
        # Find session
        session_doc = await self.db.user_sessions.find_one(
            {"session_token": session_token},
            {"_id": 0}
        )
        
        if not session_doc:
            return None
        
        # Check expiry
        expires_at = session_doc["expires_at"]
        if isinstance(expires_at, str):
            expires_at = datetime.fromisoformat(expires_at)
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        
        if expires_at < datetime.now(timezone.utc):
            # Delete expired session
            await self.db.user_sessions.delete_one({"session_token": session_token})
            return None
        
        # Get user data
        user_doc = await self.db.users.find_one(
            {"user_id": session_doc["user_id"]},
            {"_id": 0}
        )
        
        return user_doc
    
    async def delete_session(self, session_token: str) -> None:
        """Delete session from database"""
        await self.db.user_sessions.delete_one({"session_token": session_token})
    
    async def get_session_token(self, request: Request, session_token: Optional[str] = Cookie(None)) -> Optional[str]:
        """Get session token from cookie or Authorization header"""
        # Try cookie first
        if session_token:
            return session_token
        
        # Try Authorization header
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            return auth_header.replace("Bearer ", "")
        
        return None

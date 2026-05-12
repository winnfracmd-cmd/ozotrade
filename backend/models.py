from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime

class SessionData(BaseModel):
    id: str
    email: str
    name: str
    picture: str
    session_token: str

from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uuid
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '../../..'))
from database.connection import get_db

router = APIRouter()

class SessionCreate(BaseModel):
    user_name: str
    job_role: str
    experience_level: str  # "fresher", "junior", "mid", "senior"
    interview_type: str    # "technical", "hr", "behavioral", "mixed"

class Session(BaseModel):
    session_id: str
    user_name: str
    job_role: str
    experience_level: str
    interview_type: str
    created_at: str
    status: str

@router.post("/create", response_model=Session)
async def create_session(data: SessionCreate):
    db = get_db()
    session_id = str(uuid.uuid4())
    session = {
        "session_id": session_id,
        "user_name": data.user_name,
        "job_role": data.job_role,
        "experience_level": data.experience_level,
        "interview_type": data.interview_type,
        "created_at": datetime.utcnow().isoformat(),
        "status": "active",
        "messages": [],
        "feedback": None
    }
    await db.sessions.insert_one(session)
    return Session(**{k: v for k, v in session.items() if k != '_id' and k != 'messages' and k != 'feedback'})

@router.get("/{session_id}")
async def get_session(session_id: str):
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    session.pop("_id", None)
    return session

@router.get("/")
async def list_sessions():
    db = get_db()
    sessions = await db.sessions.find({}, {"_id": 0}).to_list(100)
    return sessions

@router.delete("/{session_id}")
async def delete_session(session_id: str):
    db = get_db()
    result = await db.sessions.delete_one({"session_id": session_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session deleted"}

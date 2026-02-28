from fastapi import APIRouter, HTTPException, UploadFile, File, BackgroundTasks
from pydantic import BaseModel
from typing import Optional, List
import sys, os, uuid, tempfile, shutil
from datetime import datetime

sys.path.append(os.path.join(os.path.dirname(__file__), '../../..'))
from database.connection import get_db

router = APIRouter()

class ChatMessage(BaseModel):
    session_id: str
    user_answer: str
    question_number: int

class QuestionResponse(BaseModel):
    question: str
    question_number: int
    session_id: str

@router.post("/start/{session_id}")
async def start_interview(session_id: str):
    """Get the first interview question for the session"""
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Import here to avoid circular imports
    sys.path.append(os.path.join(os.path.dirname(__file__), '../../../ai-services/llm'))
    from gemini_interviewer import get_opening_question

    question = await get_opening_question(
        job_role=session["job_role"],
        experience_level=session["experience_level"],
        interview_type=session["interview_type"]
    )

    # Store question in session
    await db.sessions.update_one(
        {"session_id": session_id},
        {"$push": {"messages": {"role": "assistant", "content": question, "timestamp": datetime.utcnow().isoformat()}}}
    )

    return {"question": question, "question_number": 1, "session_id": session_id}

@router.post("/answer")
async def submit_answer(data: ChatMessage):
    """Submit user answer and get next question"""
    db = get_db()
    session = await db.sessions.find_one({"session_id": data.session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    sys.path.append(os.path.join(os.path.dirname(__file__), '../../../ai-services/llm'))
    from gemini_interviewer import get_next_question

    # Save user answer
    await db.sessions.update_one(
        {"session_id": data.session_id},
        {"$push": {"messages": {"role": "user", "content": data.user_answer, "timestamp": datetime.utcnow().isoformat()}}}
    )

    messages = session.get("messages", [])

    if data.question_number >= 8:
        # End of interview
        return {"question": None, "is_complete": True, "session_id": data.session_id, "question_number": data.question_number + 1}

    next_question = await get_next_question(
        messages=messages,
        user_answer=data.user_answer,
        job_role=session["job_role"],
        experience_level=session["experience_level"],
        interview_type=session["interview_type"],
        question_number=data.question_number
    )

    # Save AI question
    await db.sessions.update_one(
        {"session_id": data.session_id},
        {"$push": {"messages": {"role": "assistant", "content": next_question, "timestamp": datetime.utcnow().isoformat()}}}
    )

    return {
        "question": next_question,
        "is_complete": False,
        "session_id": data.session_id,
        "question_number": data.question_number + 1
    }

@router.post("/transcribe/{session_id}")
async def transcribe_audio(session_id: str, audio: UploadFile = File(...)):
    """Transcribe audio blob to text using Whisper"""
    sys.path.append(os.path.join(os.path.dirname(__file__), '../../../ai-services/speech'))
    from transcriber import transcribe_audio_file

    with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp:
        shutil.copyfileobj(audio.file, tmp)
        tmp_path = tmp.name

    try:
        transcript = await transcribe_audio_file(tmp_path)
    finally:
        os.unlink(tmp_path)

    return {"transcript": transcript, "session_id": session_id}

@router.get("/history/{session_id}")
async def get_history(session_id: str):
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"messages": session.get("messages", []), "session_id": session_id}

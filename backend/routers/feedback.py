from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
import sys, os
from datetime import datetime

sys.path.append(os.path.join(os.path.dirname(__file__), '../../..'))
from database.connection import get_db

router = APIRouter()

class AnalysisRequest(BaseModel):
    session_id: str
    transcript_text: Optional[str] = None

@router.post("/generate/{session_id}")
async def generate_feedback(session_id: str):
    """Generate comprehensive feedback for a completed interview session"""
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = session.get("messages", [])
    if not messages:
        raise HTTPException(status_code=400, detail="No interview messages found")

    sys.path.append(os.path.join(os.path.dirname(__file__), '../../../ai-services/llm'))
    from gemini_interviewer import generate_feedback

    sys.path.append(os.path.join(os.path.dirname(__file__), '../../../ai-services/analysis'))
    from confidence_analyzer import analyze_responses

    # Get all user answers
    user_answers = [m["content"] for m in messages if m["role"] == "user"]

    # Analyze answers
    analysis = await analyze_responses(user_answers)

    # Generate AI feedback
    ai_feedback = await generate_feedback(
        messages=messages,
        job_role=session["job_role"],
        experience_level=session["experience_level"],
        interview_type=session["interview_type"]
    )

    feedback_doc = {
        "session_id": session_id,
        "generated_at": datetime.utcnow().isoformat(),
        "overall_score": analysis["overall_score"],
        "confidence_score": analysis["confidence_score"],
        "clarity_score": analysis["clarity_score"],
        "filler_words": analysis["filler_words"],
        "filler_word_count": analysis["filler_word_count"],
        "word_count": analysis["word_count"],
        "avg_response_length": analysis["avg_response_length"],
        "strengths": ai_feedback.get("strengths", []),
        "improvements": ai_feedback.get("improvements", []),
        "tips": ai_feedback.get("tips", []),
        "summary": ai_feedback.get("summary", ""),
        "detailed_feedback": ai_feedback.get("detailed_feedback", ""),
        "answer_quality_scores": ai_feedback.get("answer_quality_scores", [])
    }

    # Save feedback
    await db.sessions.update_one(
        {"session_id": session_id},
        {"$set": {"feedback": feedback_doc, "status": "completed"}}
    )
    await db.feedback.insert_one({**feedback_doc})

    return feedback_doc

@router.get("/{session_id}")
async def get_feedback(session_id: str):
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    feedback = session.get("feedback")
    if not feedback:
        raise HTTPException(status_code=404, detail="No feedback generated yet. Complete the interview first.")
    return feedback

"""
MongoDB Schema Definitions for AI Interview Coach
These are Pydantic models used for validation and documentation.
Motor (async MongoDB driver) is used for actual DB operations.
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class ExperienceLevel(str, Enum):
    fresher = "fresher"
    junior = "junior"
    mid = "mid"
    senior = "senior"


class InterviewType(str, Enum):
    technical = "technical"
    hr = "hr"
    behavioral = "behavioral"
    mixed = "mixed"


class Message(BaseModel):
    role: str  # "assistant" or "user"
    content: str
    timestamp: str


class FeedbackSchema(BaseModel):
    session_id: str
    generated_at: str
    overall_score: int = Field(ge=0, le=100)
    confidence_score: int = Field(ge=0, le=100)
    clarity_score: int = Field(ge=0, le=100)
    filler_words: Dict[str, int] = {}
    filler_word_count: int = 0
    word_count: int = 0
    avg_response_length: int = 0
    strengths: List[str] = []
    improvements: List[str] = []
    tips: List[str] = []
    summary: str = ""
    detailed_feedback: str = ""
    answer_quality_scores: List[Dict[str, Any]] = []


class SessionSchema(BaseModel):
    session_id: str
    user_name: str
    job_role: str
    experience_level: ExperienceLevel
    interview_type: InterviewType
    created_at: str
    status: str = "active"  # active, completed
    messages: List[Message] = []
    feedback: Optional[FeedbackSchema] = None


# MongoDB indexes to create on startup
INDEXES = {
    "sessions": [
        {"key": "session_id", "unique": True},
        {"key": "created_at", "direction": -1},
        {"key": "status"},
    ],
    "feedback": [
        {"key": "session_id", "unique": True},
        {"key": "overall_score"},
    ],
}

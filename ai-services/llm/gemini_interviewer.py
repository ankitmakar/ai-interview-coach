"""
Gemini AI Interviewer - The brain of the interview coach
Uses Google Gemini 1.5 Flash (free tier) for all AI interactions
"""
import os
import json
import httpx
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = "gemini-1.5-flash"
GEMINI_BASE_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"


async def _call_gemini(prompt: str, system_prompt: str = "") -> str:
    """Core function to call Gemini API"""
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY not set in environment variables")

    contents = []
    if system_prompt:
        contents.append({"role": "user", "parts": [{"text": f"SYSTEM: {system_prompt}\n\nUSER: {prompt}"}]})
    else:
        contents.append({"role": "user", "parts": [{"text": prompt}]})

    payload = {
        "contents": contents,
        "generationConfig": {
            "temperature": 0.8,
            "topP": 0.95,
            "maxOutputTokens": 1024,
        }
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            f"{GEMINI_BASE_URL}?key={GEMINI_API_KEY}",
            json=payload,
            headers={"Content-Type": "application/json"}
        )
        response.raise_for_status()
        data = response.json()

    try:
        return data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError) as e:
        raise ValueError(f"Unexpected Gemini response format: {data}") from e


async def get_opening_question(job_role: str, experience_level: str, interview_type: str) -> str:
    """Generate the first interview question"""
    prompt = f"""You are an experienced technical interviewer at a top tech company.
    
You're interviewing a candidate for: {job_role}
Experience level: {experience_level}
Interview type: {interview_type}

Start the interview with a warm, professional greeting and then ask ONE strong opening question appropriate for the role and experience level.

If it's a technical interview, ask about their background and a core technical concept.
If it's an HR interview, ask about their background and motivation.
If it's behavioral, ask a relevant behavioral question using STAR format guidance.

Keep the question natural, conversational, and NOT intimidating. This is question 1 of 8.
Just provide the greeting + question text directly, no meta-commentary."""

    return await _call_gemini(prompt)


async def get_next_question(
    messages: List[Dict],
    user_answer: str,
    job_role: str,
    experience_level: str,
    interview_type: str,
    question_number: int
) -> str:
    """Generate follow-up question based on conversation history"""

    # Build conversation context
    history = ""
    for msg in messages[-6:]:  # Last 6 messages for context
        role = "Interviewer" if msg["role"] == "assistant" else "Candidate"
        history += f"{role}: {msg['content']}\n\n"

    prompt = f"""You are an experienced interviewer for a {job_role} position ({experience_level} level, {interview_type} interview).

Previous conversation:
{history}
Candidate's latest answer: {user_answer}

This is question {question_number + 1} of 8.

Based on their answer, ask ONE insightful follow-up question that:
- Digs deeper into something they mentioned, OR
- Covers a new important topic for the {job_role} role
- Is appropriate for {experience_level} level
- Matches {interview_type} interview style

If the answer was strong, acknowledge it briefly and ask a harder follow-up.
If it was weak or vague, probe gently for more detail.

Provide ONLY the question/response text. Keep it natural and conversational."""

    return await _call_gemini(prompt)


async def generate_feedback(
    messages: List[Dict],
    job_role: str,
    experience_level: str,
    interview_type: str
) -> Dict[str, Any]:
    """Generate comprehensive interview feedback"""

    conversation = ""
    for msg in messages:
        role = "Interviewer" if msg["role"] == "assistant" else "Candidate"
        conversation += f"{role}: {msg['content']}\n\n"

    prompt = f"""You are an expert career coach reviewing a mock interview.

Job Role: {job_role}
Experience Level: {experience_level}  
Interview Type: {interview_type}

Full Interview Transcript:
{conversation}

Analyze this interview and provide feedback in the following JSON format ONLY (no markdown, no code blocks, pure JSON):
{{
  "summary": "2-3 sentence overall performance summary",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement area 1", "improvement area 2", "improvement area 3"],
  "tips": ["actionable tip 1", "actionable tip 2", "actionable tip 3"],
  "detailed_feedback": "3-4 paragraph detailed feedback covering communication, technical depth, confidence, and areas to focus on",
  "answer_quality_scores": [
    {{"question_num": 1, "score": 85, "brief_feedback": "Good answer but could be more specific"}},
    {{"question_num": 2, "score": 70, "brief_feedback": "Needs more examples"}}
  ]
}}"""

    raw = await _call_gemini(prompt)

    # Clean and parse JSON
    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        # Fallback if JSON parsing fails
        return {
            "summary": raw[:300] if len(raw) > 300 else raw,
            "strengths": ["Good communication", "Relevant experience", "Professional demeanor"],
            "improvements": ["Provide more specific examples", "Practice STAR method", "Research the company"],
            "tips": ["Practice answering out loud", "Record yourself", "Do mock interviews weekly"],
            "detailed_feedback": raw,
            "answer_quality_scores": []
        }


async def analyze_resume(resume_text: str) -> Dict[str, Any]:
    """Extract key information from resume"""
    prompt = f"""Analyze this resume and extract key information. Return JSON ONLY (no markdown):
{{
  "skills": ["skill1", "skill2"],
  "experience": ["experience highlight 1", "experience highlight 2"],
  "education": ["degree/certification 1"],
  "suggested_roles": ["role1", "role2"],
  "key_topics": ["topic1 to ask in interview", "topic2"]
}}

Resume:
{resume_text[:3000]}"""

    raw = await _call_gemini(prompt)
    raw = raw.strip().strip("```json").strip("```").strip()
    try:
        return json.loads(raw)
    except:
        return {
            "skills": ["Python", "Communication", "Problem Solving"],
            "experience": ["Professional experience detected"],
            "education": ["Degree detected"],
            "suggested_roles": ["Software Engineer", "Analyst"],
            "key_topics": ["Technical skills", "Project experience"]
        }


async def generate_resume_questions(resume_text: str, job_role: str) -> List[str]:
    """Generate personalized questions from resume"""
    prompt = f"""Based on this resume, generate 8 targeted interview questions for a {job_role} position.
Return as JSON array of strings ONLY: ["question 1", "question 2", ...]

Resume: {resume_text[:2000]}"""

    raw = await _call_gemini(prompt)
    raw = raw.strip().strip("```json").strip("```").strip()
    try:
        return json.loads(raw)
    except:
        return [
            f"Tell me about your most relevant experience for this {job_role} role.",
            "What technical skills do you bring to this position?",
            "Describe a challenging project you worked on.",
            "How do you handle tight deadlines?",
            "Where do you see yourself in 5 years?"
        ]

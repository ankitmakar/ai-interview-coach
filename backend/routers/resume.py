from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import sys, os, tempfile, shutil

router = APIRouter()

class ResumeAnalysis(BaseModel):
    skills: list
    experience: list
    education: list
    suggested_roles: list
    key_topics: list

@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    """Upload and parse resume to extract context for personalized interviews"""
    if not file.filename.endswith(('.pdf', '.txt', '.docx')):
        raise HTTPException(status_code=400, detail="Only PDF, TXT, DOCX files supported")

    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        sys.path.append(os.path.join(os.path.dirname(__file__), '../../../ai-services/llm'))
        from gemini_interviewer import analyze_resume

        with open(tmp_path, 'rb') as f:
            content = f.read()

        # For PDF, try to extract text
        text = ""
        if file.filename.endswith('.pdf'):
            try:
                import PyPDF2
                import io
                reader = PyPDF2.PdfReader(io.BytesIO(content))
                text = " ".join([page.extract_text() for page in reader.pages])
            except:
                text = content.decode('utf-8', errors='ignore')
        else:
            text = content.decode('utf-8', errors='ignore')

        analysis = await analyze_resume(text)
        return analysis
    finally:
        os.unlink(tmp_path)

@router.post("/generate-questions")
async def generate_resume_questions(resume_text: str, job_role: str):
    """Generate interview questions based on resume content"""
    sys.path.append(os.path.join(os.path.dirname(__file__), '../../../ai-services/llm'))
    from gemini_interviewer import generate_resume_questions

    questions = await generate_resume_questions(resume_text, job_role)
    return {"questions": questions}

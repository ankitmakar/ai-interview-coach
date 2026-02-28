from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import uvicorn

from routers import sessions, interviews, feedback, resume
from database.connection import connect_db, disconnect_db

app = FastAPI(
    title="AI Interview Coach API",
    description="Backend for AI-powered mock interview platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await connect_db()

@app.on_event("shutdown")
async def shutdown():
    await disconnect_db()

app.include_router(sessions.router, prefix="/api/sessions", tags=["Sessions"])
app.include_router(interviews.router, prefix="/api/interviews", tags=["Interviews"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["Feedback"])
app.include_router(resume.router, prefix="/api/resume", tags=["Resume"])

@app.get("/")
async def root():
    return {"message": "AI Interview Coach API is running", "status": "ok"}

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

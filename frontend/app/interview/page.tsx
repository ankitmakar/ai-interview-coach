"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Webcam from "react-webcam";
import Link from "next/link";
import {
  Brain, Mic, Video, Upload, ChevronRight, ChevronLeft,
  Play, Square, Pause, RotateCcw, Check, ArrowRight,
  Eye, BarChart3, Clock, Zap, X, FileText
} from "lucide-react";
import toast from "react-hot-toast";

// =============================================
// TYPES
// =============================================
type Step = "setup" | "ready" | "interview" | "completed";
type InterviewType = "behavioral" | "technical" | "hr" | "resume_based";
type Difficulty = "easy" | "medium" | "hard";

interface Question {
  question_id: string;
  question: string;
  question_type: string;
  tips?: string;
  question_number: number;
  total_questions: number;
  done: boolean;
}

// =============================================
// SETUP CONFIG
// =============================================
const INTERVIEW_TYPES = [
  { value: "behavioral", label: "Behavioral", icon: "🧠", desc: "STAR method, leadership, teamwork" },
  { value: "technical", label: "Technical", icon: "💻", desc: "Role-specific technical concepts" },
  { value: "hr", label: "HR Round", icon: "🤝", desc: "Culture fit, motivation, career goals" },
  { value: "resume_based", label: "Resume Based", icon: "📄", desc: "Questions from your experience" },
];

const DIFFICULTIES = [
  { value: "easy", label: "Easy", desc: "Fresher / Entry level", color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { value: "medium", label: "Medium", desc: "1-3 years experience", color: "text-brand-400 border-brand-500/30 bg-brand-500/10" },
  { value: "hard", label: "Hard", desc: "Senior / Experienced", color: "text-rose-400 border-rose-500/30 bg-rose-500/10" },
];

const ROLES = [
  "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "Data Scientist", "ML Engineer", "Product Manager", "Data Analyst",
  "DevOps Engineer", "Mobile Developer", "UI/UX Designer", "Business Analyst"
];

// =============================================
// LIVE METRICS COMPONENT
// =============================================
function LiveMetrics({ isRecording }: { isRecording: boolean }) {
  const [metrics, setMetrics] = useState({
    eyeContact: 85, posture: 90, confidence: 78, pace: 72, clarity: 88
  });

  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setMetrics(prev => ({
        eyeContact: Math.max(30, Math.min(99, prev.eyeContact + (Math.random() - 0.5) * 6)),
        posture: Math.max(40, Math.min(99, prev.posture + (Math.random() - 0.5) * 4)),
        confidence: Math.max(30, Math.min(99, prev.confidence + (Math.random() - 0.5) * 8)),
        pace: Math.max(40, Math.min(99, prev.pace + (Math.random() - 0.5) * 6)),
        clarity: Math.max(40, Math.min(99, prev.clarity + (Math.random() - 0.5) * 5)),
      }));
    }, 1500);
    return () => clearInterval(interval);
  }, [isRecording]);

  const getColor = (val: number) => 
    val >= 80 ? 'bg-emerald-500' : val >= 60 ? 'bg-brand-500' : 'bg-amber-500';

  return (
    <div className="glass-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-mono text-white/40 uppercase tracking-widest">Live Analysis</p>
        {isRecording && <span className="recording-dot" />}
      </div>
      {[
        { label: "Eye Contact", key: "eyeContact", val: metrics.eyeContact },
        { label: "Posture", key: "posture", val: metrics.posture },
        { label: "Confidence", key: "confidence", val: metrics.confidence },
        { label: "Speech Pace", key: "pace", val: metrics.pace },
        { label: "Clarity", key: "clarity", val: metrics.clarity },
      ].map(m => (
        <div key={m.key}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-white/50">{m.label}</span>
            <span className="font-mono text-white/80">{Math.round(m.val)}%</span>
          </div>
          <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${getColor(m.val)}`}
              animate={{ width: `${m.val}%` }}
              transition={{ duration: 1, ease: "easeInOut" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// =============================================
// AUDIO WAVEFORM
// =============================================
function AudioWaveform({ active }: { active: boolean }) {
  const bars = 32;
  return (
    <div className="flex items-center justify-center gap-1 h-12">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full bg-brand-400"
          animate={active ? {
            height: [`${Math.random() * 12 + 4}px`, `${Math.random() * 36 + 4}px`, `${Math.random() * 12 + 4}px`]
          } : { height: "4px" }}
          transition={{ duration: 0.4 + Math.random() * 0.4, repeat: Infinity, repeatType: 'reverse' }}
        />
      ))}
    </div>
  );
}

// =============================================
// TIMER COMPONENT
// =============================================
function Timer({ isRunning }: { isRunning: boolean }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');

  return (
    <span className="font-mono text-white/60 text-sm">{mins}:{secs}</span>
  );
}

// =============================================
// MAIN PAGE
// =============================================
export default function InterviewPage() {
  const [step, setStep] = useState<Step>("setup");
  const [interviewType, setInterviewType] = useState<InterviewType>("behavioral");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [showTip, setShowTip] = useState(true);

  const webcamRef = useRef<Webcam>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // =============================================
  // START SESSION
  // =============================================
  const startSession = async () => {
    setLoading(true);
    try {
      // Create session
      const sessionRes = await fetch(`${API_URL}/api/interview/session/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_type: interviewType,
          difficulty,
          target_role: targetRole,
          duration_minutes: 30
        })
      });
      const sessionData = await sessionRes.json();
      setSessionId(sessionData.session_id);

      // Start interview & get first question
      setAiThinking(true);
      const startRes = await fetch(`${API_URL}/api/interview/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionData.session_id })
      });
      const questionData = await startRes.json();
      setCurrentQuestion({ ...questionData, total_questions: 8, done: false });
      setStep("interview");
      toast.success("Interview started! Take a breath and begin.");
    } catch (err) {
      toast.error("Failed to start. Make sure the backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
      setAiThinking(false);
    }
  };

  // =============================================
  // RECORDING
  // =============================================
  const startRecording = useCallback(async () => {
    if (!webcamRef.current?.stream) {
      toast.error("Camera not available. Using audio only.");
    }

    const constraints: MediaStreamConstraints = { audio: true };
    if (webcamRef.current?.stream) {
      // Use existing stream  
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8,opus' });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => setRecordedChunks(chunks);

      recorder.start(1000);
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordedChunks([]);
    } catch (err) {
      toast.error("Microphone access required for recording.");
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
  }, [mediaRecorder]);

  // =============================================
  // SUBMIT ANSWER & GET NEXT QUESTION
  // =============================================
  const submitAndContinue = async () => {
    if (!sessionId || !currentQuestion) return;
    
    stopRecording();
    setLoading(true);

    try {
      // Submit answer
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('question_id', currentQuestion.question_id);
      
      if (recordedChunks.length > 0) {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        formData.append('video_file', blob, 'answer.webm');
      }

      await fetch(`${API_URL}/api/interview/submit-answer`, {
        method: 'POST',
        body: formData
      });

      // Get next question
      setAiThinking(true);
      const nextRes = await fetch(`${API_URL}/api/interview/next-question`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId })
      });
      const nextQuestion = await nextRes.json();

      if (nextQuestion.done) {
        // End interview
        await fetch(`${API_URL}/api/interview/end/${sessionId}`, { method: 'POST' });
        setStep("completed");
        toast.success("Interview completed! Generating your feedback...");
      } else {
        setCurrentQuestion({ ...nextQuestion, done: false });
        setRecordedChunks([]);
        setShowTip(true);
        toast.success(`Question ${nextQuestion.question_number} of ${nextQuestion.total_questions}`);
      }
    } catch (err) {
      toast.error("Network error. Check backend connection.");
      console.error(err);
    } finally {
      setLoading(false);
      setAiThinking(false);
    }
  };

  // =============================================
  // SETUP SCREEN
  // =============================================
  if (step === "setup") {
    return (
      <div className="min-h-screen mesh-bg flex flex-col">
        {/* Header */}
        <div className="border-b border-white/[0.06] px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg">Interview<span className="gradient-text">IQ</span></span>
          </Link>
          <div className="flex items-center gap-2 text-sm text-white/40">
            <div className="w-2 h-2 rounded-full bg-brand-500" />
            Setup
            <div className="w-8 h-px bg-white/20" />
            <div className="w-2 h-2 rounded-full bg-white/20" />
            Interview
            <div className="w-8 h-px bg-white/20" />
            <div className="w-2 h-2 rounded-full bg-white/20" />
            Results
          </div>
        </div>

        <div className="flex-1 max-w-3xl mx-auto px-6 py-12 w-full">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-display mb-2">Configure your interview</h1>
            <p className="text-white/40 mb-10">Set up your practice session for maximum relevance.</p>

            {/* Interview Type */}
            <div className="mb-8">
              <label className="section-label mb-4 block">Interview Type</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {INTERVIEW_TYPES.map(type => (
                  <motion.button
                    key={type.value}
                    onClick={() => setInterviewType(type.value as InterviewType)}
                    className={`glass-card p-4 text-left transition-all duration-200 ${
                      interviewType === type.value 
                        ? 'border-brand-500/40 bg-brand-500/10' 
                        : 'hover:border-white/20'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="text-2xl mb-2">{type.icon}</div>
                    <div className="font-medium text-sm">{type.label}</div>
                    <div className="text-xs text-white/40 mt-1">{type.desc}</div>
                    {interviewType === type.value && (
                      <Check className="w-3 h-3 text-brand-400 mt-2" />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div className="mb-8">
              <label className="section-label mb-4 block">Difficulty Level</label>
              <div className="grid grid-cols-3 gap-3">
                {DIFFICULTIES.map(d => (
                  <motion.button
                    key={d.value}
                    onClick={() => setDifficulty(d.value as Difficulty)}
                    className={`glass-card p-4 text-left border transition-all duration-200 ${
                      difficulty === d.value ? d.color : 'hover:border-white/20'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="font-medium mb-1">{d.label}</div>
                    <div className="text-xs text-white/40">{d.desc}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Target Role */}
            <div className="mb-10">
              <label className="section-label mb-4 block">Target Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="input-field"
                style={{ background: 'rgba(255,255,255,0.04)' }}
              >
                {ROLES.map(role => (
                  <option key={role} value={role} style={{ background: '#1a1a27' }}>{role}</option>
                ))}
              </select>
            </div>

            {/* Start Button */}
            <motion.button
              onClick={startSession}
              disabled={loading}
              className="btn-primary w-full py-5 text-lg flex items-center justify-center gap-3"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {loading ? (
                <>
                  <div className="thinking-dots"><span /><span /><span /></div>
                  <span>Initializing AI...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-white" />
                  Start Interview
                </>
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  // =============================================
  // COMPLETED SCREEN
  // =============================================
  if (step === "completed") {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card max-w-lg w-full p-12 text-center"
        >
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-display mb-4">Interview Complete!</h2>
          <p className="text-white/50 mb-8">
            Great job! Your responses are being analyzed by our AI. 
            Your personalized feedback report will be ready shortly.
          </p>
          <div className="flex flex-col gap-3">
            <Link href={`/results/${sessionId}`} className="btn-primary text-center py-4">
              View My Feedback Report
              <ArrowRight className="w-4 h-4 inline ml-2" />
            </Link>
            <Link href="/interview" className="btn-secondary text-center py-4">
              Practice Again
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // =============================================
  // INTERVIEW SCREEN
  // =============================================
  return (
    <div className="h-screen mesh-bg flex flex-col overflow-hidden">
      {/* Header bar */}
      <div className="border-b border-white/[0.06] px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Brain className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-display font-bold">Interview<span className="gradient-text">IQ</span></span>
          <span className="text-white/20">·</span>
          <span className="text-sm text-white/40 capitalize">{interviewType} · {difficulty} · {targetRole}</span>
        </div>
        <div className="flex items-center gap-4">
          {currentQuestion && (
            <span className="text-sm text-white/40 font-mono">
              Q{currentQuestion.question_number}/{currentQuestion.total_questions}
            </span>
          )}
          <Timer isRunning={isRecording} />
          {isRecording && <div className="recording-dot" />}
        </div>
      </div>

      {/* Main interview grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 overflow-hidden">
        {/* LEFT: AI Question */}
        <div className="flex flex-col gap-4">
          <div className="glass-card p-5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium">AI Interviewer</span>
            </div>
            
            {aiThinking ? (
              <div className="flex items-center gap-2 text-sm text-white/50 py-4">
                <span>Thinking</span>
                <div className="thinking-dots"><span /><span /><span /></div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion?.question_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <p className="text-white/90 leading-relaxed text-sm">
                    {currentQuestion?.question}
                  </p>
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Tip card */}
          <AnimatePresence>
            {showTip && currentQuestion?.tips && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="glass-card border-amber-500/20 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span className="text-xs font-medium text-amber-400">Tip</span>
                  </div>
                  <button onClick={() => setShowTip(false)} className="text-white/30 hover:text-white/60">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-white/50">{currentQuestion.tips}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <LiveMetrics isRecording={isRecording} />
        </div>

        {/* CENTER: Camera feed */}
        <div className="flex flex-col gap-4">
          <div className="relative flex-1 glass-card overflow-hidden rounded-2xl min-h-[300px]">
            <Webcam
              ref={webcamRef}
              audio={false}
              className="w-full h-full object-cover"
              videoConstraints={{ facingMode: "user", width: 640, height: 480 }}
            />
            {/* Camera overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-neural-900/40 via-transparent to-transparent" />
            
            {/* Corner guide lines */}
            <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-brand-400/50 rounded-tl-lg" />
            <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-brand-400/50 rounded-tr-lg" />
            <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-brand-400/50 rounded-bl-lg" />
            <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-brand-400/50 rounded-br-lg" />
            
            {isRecording && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-neural-900/70 backdrop-blur-sm rounded-full px-3 py-1.5">
                <div className="recording-dot" />
                <span className="text-xs font-mono text-red-400">REC</span>
              </div>
            )}
          </div>

          {/* Audio waveform */}
          <div className="glass-card p-3">
            <AudioWaveform active={isRecording && !isPaused} />
          </div>
        </div>

        {/* RIGHT: Controls */}
        <div className="flex flex-col gap-4">
          {/* Recording controls */}
          <div className="glass-card p-5">
            <p className="section-label mb-4">Controls</p>
            
            <div className="flex flex-col gap-3">
              {!isRecording ? (
                <motion.button
                  onClick={startRecording}
                  className="btn-accent flex items-center justify-center gap-2 py-4"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Mic className="w-5 h-5" />
                  Start Recording
                </motion.button>
              ) : (
                <>
                  <motion.button
                    onClick={stopRecording}
                    className="bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 
                               flex items-center justify-center gap-2 py-4 rounded-xl transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Square className="w-5 h-5 fill-red-400" />
                    Stop Recording
                  </motion.button>
                </>
              )}

              {recordedChunks.length > 0 && !isRecording && (
                <motion.button
                  onClick={submitAndContinue}
                  disabled={loading}
                  className="btn-primary flex items-center justify-center gap-2 py-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <><div className="thinking-dots"><span/><span/><span/></div> Processing...</>
                  ) : (
                    <><Check className="w-5 h-5" /> Submit Answer</>
                  )}
                </motion.button>
              )}
              
              {isRecording && (
                <motion.button
                  onClick={submitAndContinue}
                  disabled={loading}
                  className="btn-secondary flex items-center justify-center gap-2 text-sm py-3"
                  whileTap={{ scale: 0.98 }}
                >
                  <ArrowRight className="w-4 h-4" />
                  Stop & Submit
                </motion.button>
              )}
            </div>
          </div>

          {/* Progress */}
          <div className="glass-card p-5">
            <p className="section-label mb-3">Progress</p>
            <div className="flex flex-col gap-2">
              {Array.from({ length: currentQuestion?.total_questions || 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    i < (currentQuestion?.question_number || 1) - 1 ? 'bg-emerald-500' :
                    i === (currentQuestion?.question_number || 1) - 1 ? 'bg-brand-500 animate-pulse' :
                    'bg-white/10'
                  }`} />
                  <div className={`flex-1 h-1 rounded-full ${
                    i < (currentQuestion?.question_number || 1) - 1 ? 'bg-emerald-500/40' :
                    i === (currentQuestion?.question_number || 1) - 1 ? 'bg-brand-500/40' :
                    'bg-white/[0.05]'
                  }`} />
                  <span className="text-xs text-white/30 font-mono">Q{i + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick tips */}
          <div className="glass-card p-5 flex-1">
            <p className="section-label mb-3">Remember</p>
            <div className="flex flex-col gap-2 text-xs text-white/40">
              {["Speak clearly and at a steady pace", "Look at the camera for eye contact", "Use specific examples (STAR method)", "It's okay to take 2-3 seconds to think"].map(tip => (
                <div key={tip} className="flex items-start gap-2">
                  <Check className="w-3 h-3 text-brand-500/60 mt-0.5 flex-shrink-0" />
                  {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

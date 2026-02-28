"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Message {
  role: "assistant" | "user";
  content: string;
  timestamp: string;
}

export default function InterviewPage() {
  const { sessionId } = useParams() as { sessionId: string };
  const router = useRouter();

  const [session, setSession] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [questionNumber, setQuestionNumber] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mode, setMode] = useState<"text" | "voice">("text");
  const [aiThinking, setAiThinking] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load session
  useEffect(() => {
    const loadSession = async () => {
      try {
        const { data } = await axios.get(`${API}/api/sessions/${sessionId}`);
        setSession(data);
      } catch {
        toast.error("Session not found");
        router.push("/setup");
      }
    };
    loadSession();
  }, [sessionId]);

  // Start camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        toast.error("Camera/mic access denied. Using text mode.");
        setMode("text");
      }
    };
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiThinking]);

  const startInterview = async () => {
    setIsLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/interviews/start/${sessionId}`);
      setCurrentQuestion(data.question);
      setQuestionNumber(1);
      setMessages([{ role: "assistant", content: data.question, timestamp: new Date().toISOString() }]);
      setHasStarted(true);
    } catch {
      toast.error("Failed to start interview. Make sure the backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    if (!streamRef.current) {
      toast.error("No microphone access");
      return;
    }
    audioChunksRef.current = [];
    const mediaRecorder = new MediaRecorder(streamRef.current);
    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunksRef.current.push(e.data);
    };
    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      await transcribeAudio(audioBlob);
    };
    mediaRecorder.start();
    setIsRecording(true);
    setRecordingTime(0);
    timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");
      const { data } = await axios.post(`${API}/api/interviews/transcribe/${sessionId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUserAnswer(data.transcript);
      toast.success("Transcribed!");
    } catch {
      toast.error("Transcription failed. Type your answer instead.");
    } finally {
      setIsTranscribing(false);
    }
  };

  const submitAnswer = async () => {
    if (!userAnswer.trim()) {
      toast.error("Please provide an answer first");
      return;
    }
    const answer = userAnswer.trim();
    setUserAnswer("");
    setMessages(prev => [...prev, { role: "user", content: answer, timestamp: new Date().toISOString() }]);
    setAiThinking(true);

    try {
      const { data } = await axios.post(`${API}/api/interviews/answer`, {
        session_id: sessionId,
        user_answer: answer,
        question_number: questionNumber,
      });

      setAiThinking(false);

      if (data.is_complete) {
        setIsComplete(true);
        toast.success("Interview complete! Generating feedback...");
        await generateFeedback();
      } else {
        setCurrentQuestion(data.question);
        setQuestionNumber(data.question_number);
        setMessages(prev => [...prev, { role: "assistant", content: data.question, timestamp: new Date().toISOString() }]);
      }
    } catch {
      setAiThinking(false);
      toast.error("Failed to submit answer");
    }
  };

  const generateFeedback = async () => {
    try {
      await axios.post(`${API}/api/feedback/generate/${sessionId}`);
      setTimeout(() => router.push(`/results/${sessionId}`), 2000);
    } catch {
      toast.error("Failed to generate feedback");
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  if (!session) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="text-gray-500">Loading session...</div>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-black mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>Interview Complete!</h2>
          <p className="text-gray-400 mb-4">Analyzing your performance...</p>
          <div className="flex items-center justify-center gap-2">
            <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-void flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4"
        style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #252535' }}>
        <div className="flex items-center gap-3">
          <span className="text-xl font-black gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>InterviewIQ</span>
          <span className="text-gray-600">·</span>
          <span className="text-sm text-gray-400">{session.job_role}</span>
          <span className="px-2 py-0.5 rounded-full text-xs capitalize"
            style={{ background: 'rgba(124,106,247,0.2)', color: '#a89cf8' }}>
            {session.interview_type}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">Q{questionNumber}/8</span>
          <div className="w-32 h-1.5 rounded-full bg-white/5">
            <div className="h-full rounded-full bg-purple-500 transition-all" style={{ width: `${(questionNumber / 8) * 100}%` }} />
          </div>
          <span className="text-sm text-gray-400">{session.user_name}</span>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Video + Controls */}
        <div className="w-80 flex flex-col" style={{ borderRight: '1px solid #252535' }}>
          {/* Video feed */}
          <div className="relative aspect-video bg-ink">
            <video
              ref={videoRef}
              autoPlay
              muted
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            {/* Recording indicator */}
            {isRecording && (
              <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1 rounded-full"
                style={{ background: 'rgba(0,0,0,0.7)' }}>
                <div className="w-2 h-2 rounded-full bg-red-500 recording-pulse" />
                <span className="text-xs font-mono text-red-400">{formatTime(recordingTime)}</span>
              </div>
            )}
            {/* Transcribing overlay */}
            {isTranscribing && (
              <div className="absolute inset-0 flex items-center justify-center"
                style={{ background: 'rgba(0,0,0,0.7)' }}>
                <div className="text-center">
                  <div className="flex gap-1 justify-center mb-2">
                    {[...Array(16)].map((_, i) => (
                      <div key={i} className="waveform-bar"
                        style={{ height: `${Math.random() * 24 + 8}px`, animationDelay: `${i * 0.06}s` }} />
                    ))}
                  </div>
                  <p className="text-xs text-purple-300">Transcribing...</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex-1 p-4 space-y-4">
            {/* Mode toggle */}
            <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid #252535' }}>
              {["text", "voice"].map(m => (
                <button key={m} onClick={() => setMode(m as any)}
                  className="flex-1 py-2 text-xs font-semibold capitalize transition-all"
                  style={{
                    background: mode === m ? '#7c6af7' : 'transparent',
                    color: mode === m ? 'white' : '#888',
                  }}>
                  {m === "text" ? "✏️ Text" : "🎤 Voice"}
                </button>
              ))}
            </div>

            {/* Voice recording */}
            {mode === "voice" && (
              <div className="text-center">
                <motion.button
                  onClick={isRecording ? stopRecording : startRecording}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-2xl transition-all"
                  style={{
                    background: isRecording
                      ? 'linear-gradient(135deg, #ff4d4d, #cc0000)'
                      : 'linear-gradient(135deg, #7c6af7, #5e4de0)',
                    boxShadow: isRecording ? '0 0 30px rgba(255,77,77,0.5)' : '0 0 20px rgba(124,106,247,0.3)',
                  }}>
                  {isRecording ? "⏹" : "🎤"}
                </motion.button>
                <p className="text-xs text-gray-500 mt-2">
                  {isRecording ? "Click to stop & transcribe" : isTranscribing ? "Transcribing..." : "Click to record"}
                </p>
              </div>
            )}

            {/* Stats */}
            <div className="space-y-2">
              {[
                { label: "Questions Done", val: questionNumber, max: 8, color: "#7c6af7" },
                { label: "Remaining", val: 8 - questionNumber, max: 8, color: "#4dcfff" },
              ].map(stat => (
                <div key={stat.label} className="glass-card-light p-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">{stat.label}</span>
                    <span style={{ color: stat.color }}>{stat.val}</span>
                  </div>
                  <div className="h-1 rounded-full bg-white/5">
                    <div className="h-full rounded-full" style={{ width: `${(stat.val / stat.max) * 100}%`, background: stat.color }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Tips */}
            <div className="p-3 rounded-lg text-xs text-gray-400" style={{ background: 'rgba(124,106,247,0.05)', border: '1px solid rgba(124,106,247,0.15)' }}>
              <div className="text-purple-400 font-semibold mb-1">💡 Tips</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>Look at the camera</li>
                <li>Speak clearly & slowly</li>
                <li>Use examples (STAR method)</li>
                <li>Avoid filler words (um, uh, like)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Chat Interface */}
        <div className="flex-1 flex flex-col">
          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {!hasStarted ? (
              <div className="flex items-center justify-center h-full">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center max-w-md">
                  <div className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl"
                    style={{ background: 'linear-gradient(135deg, rgba(124,106,247,0.2), rgba(77,207,255,0.1))', border: '2px solid rgba(124,106,247,0.3)' }}>
                    🤖
                  </div>
                  <h2 className="text-3xl font-black mb-3 gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>
                    Ready, {session.user_name}?
                  </h2>
                  <p className="text-gray-400 mb-8">
                    Your AI interviewer is ready to conduct a {session.interview_type} interview
                    for the <strong className="text-white">{session.job_role}</strong> role.
                    8 questions await. Take a breath and give it your best!
                  </p>
                  <motion.button
                    onClick={startInterview}
                    disabled={isLoading}
                    whileHover={{ scale: 1.05, boxShadow: '0 12px 40px rgba(124,106,247,0.4)' }}
                    whileTap={{ scale: 0.98 }}
                    className="px-10 py-4 rounded-xl text-lg font-bold text-white btn-primary disabled:opacity-50">
                    {isLoading ? "Preparing questions..." : "🚀 Start Interview"}
                  </motion.button>
                </motion.div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm mr-3 flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #7c6af7, #4dcfff)' }}>
                        🤖
                      </div>
                    )}
                    <div
                      className="max-w-2xl px-5 py-4 rounded-2xl text-sm leading-relaxed"
                      style={{
                        background: msg.role === "assistant"
                          ? 'rgba(124,106,247,0.1)'
                          : 'rgba(37,37,53,0.8)',
                        border: `1px solid ${msg.role === "assistant" ? 'rgba(124,106,247,0.2)' : '#252535'}`,
                        color: msg.role === "assistant" ? '#e8e8f0' : '#c0c0d8',
                      }}>
                      {msg.content}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm ml-3 flex-shrink-0"
                        style={{ background: 'rgba(57,255,156,0.2)', border: '1px solid rgba(57,255,156,0.3)' }}>
                        👤
                      </div>
                    )}
                  </motion.div>
                ))}

                {/* AI Thinking */}
                {aiThinking && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm mr-3"
                      style={{ background: 'linear-gradient(135deg, #7c6af7, #4dcfff)' }}>
                      🤖
                    </div>
                    <div className="px-5 py-4 rounded-2xl" style={{ background: 'rgba(124,106,247,0.1)', border: '1px solid rgba(124,106,247,0.2)' }}>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Thinking</span>
                        <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={chatEndRef} />
              </>
            )}
          </div>

          {/* Input area */}
          {hasStarted && !aiThinking && (
            <div className="p-5" style={{ borderTop: '1px solid #252535' }}>
              <div className="flex items-end gap-3">
                <div className="flex-1 relative">
                  <textarea
                    value={userAnswer}
                    onChange={e => setUserAnswer(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitAnswer(); }
                    }}
                    placeholder={isTranscribing ? "Transcribing your voice..." : "Type your answer here... (Enter to submit, Shift+Enter for new line)"}
                    rows={3}
                    disabled={isTranscribing}
                    className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 resize-none outline-none"
                    style={{
                      background: '#0a0a0f',
                      border: '1px solid #252535',
                      fontFamily: 'Space Grotesk, sans-serif',
                    }}
                  />
                </div>
                <motion.button
                  onClick={submitAnswer}
                  disabled={!userAnswer.trim() || isTranscribing}
                  whileHover={userAnswer.trim() ? { scale: 1.05 } : {}}
                  whileTap={userAnswer.trim() ? { scale: 0.95 } : {}}
                  className="px-5 py-3 rounded-xl text-sm font-bold transition-all text-white btn-primary disabled:opacity-30 disabled:cursor-not-allowed">
                  Submit →
                </motion.button>
              </div>
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-gray-600">Press Enter to submit • Shift+Enter for new line</p>
                {mode === "voice" && !isRecording && userAnswer && (
                  <span className="text-xs text-green-400">✓ Voice transcribed — edit if needed</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Brain, Trophy, TrendingUp, MessageSquare, Eye, Mic,
  ChevronRight, RotateCcw, CheckCircle2, AlertCircle,
  BarChart3, Zap, Target, BookOpen, ArrowRight, Star
} from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip
} from "recharts";

// =============================================
// MOCK DATA (replace with real API data)
// =============================================
const MOCK_FEEDBACK = {
  overall_score: 81,
  performance_level: "Good",
  confidence_score: 79,
  communication_score: 84,
  content_score: 82,
  body_language_score: 77,
  strengths: [
    "Clear and structured communication style",
    "Good use of specific examples from past experience",
    "Maintained professional composure throughout",
    "Strong understanding of technical concepts"
  ],
  areas_for_improvement: [
    "Reduce filler words (um, like) — detected 8 times",
    "Increase eye contact with camera during responses",
    "Expand on the impact/results of your examples",
    "Work on posture — tendency to slouch mid-answer"
  ],
  personalized_action_plan: "Focus on the STAR method to structure behavioral answers more effectively. Practice recording yourself daily for 15 minutes — playback helps identify filler words and body language issues. Research your target companies before interviews and prepare role-specific examples. Join a Toastmasters group or use mirror practice to improve eye contact and reduce nervous habits.",
  recommended_resources: [
    "Book: 'Cracking the PM Interview' by Gayle Laakmann",
    "Website: InterviewBit.com for technical practice",
    "App: Yoodli AI for speech coaching",
    "YouTube: Jeff Su's interview preparation playlist"
  ],
  encouragement_message: "You demonstrated strong technical knowledge and genuine enthusiasm. With focused practice on communication polish, you'll be a standout candidate.",
  next_steps: [
    "Do 2 more mock interviews this week",
    "Record and review your STAR answers",
    "Research 3 companies in your target industry"
  ],
  question_analyses: [
    { question: "Tell me about yourself", overall_score: 85, confidence_score: 82, content_score: 87, filler_words: 2, duration: 68 },
    { question: "Describe a challenge you overcame", overall_score: 78, confidence_score: 75, content_score: 80, filler_words: 4, duration: 95 },
    { question: "Where do you see yourself in 5 years?", overall_score: 83, confidence_score: 80, content_score: 85, filler_words: 1, duration: 72 },
    { question: "What's your greatest strength?", overall_score: 88, confidence_score: 86, content_score: 90, filler_words: 0, duration: 58 },
    { question: "How do you handle pressure?", overall_score: 76, confidence_score: 74, content_score: 78, filler_words: 5, duration: 88 },
    { question: "Tell me about a team conflict", overall_score: 79, confidence_score: 78, content_score: 81, filler_words: 3, duration: 102 },
  ]
};

// =============================================
// SCORE RING COMPONENT
// =============================================
function ScoreRing({ score, size = 120, label }: { score: number; size?: number; label: string }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (score / 100) * circumference;
  
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#6068f4' : '#f59e0b';

  return (
    <div className="flex flex-col items-center gap-2">
      <div style={{ width: size, height: size }} className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <motion.circle
            cx={size/2} cy={size/2} r={radius}
            fill="none" stroke={color} strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - strokeDash }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-2xl font-display font-bold"
            style={{ color }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {score}
          </motion.span>
        </div>
      </div>
      <span className="text-xs text-white/40 text-center">{label}</span>
    </div>
  );
}

// =============================================
// SCORE COLOR
// =============================================
function getScoreColor(score: number) {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 65) return 'text-brand-400';
  if (score >= 50) return 'text-amber-400';
  return 'text-red-400';
}

function getScoreBg(score: number) {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 65) return 'bg-brand-500';
  if (score >= 50) return 'bg-amber-500';
  return 'bg-red-500';
}

// =============================================
// MAIN PAGE
// =============================================
export default function ResultsPage() {
  const params = useParams();
  const sessionId = params?.id as string;
  const [feedback, setFeedback] = useState(MOCK_FEEDBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${API_URL}/api/feedback/${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.status !== 'processing') {
            setFeedback(data);
          }
        }
      } catch (err) {
        console.log("Using demo data");
      } finally {
        setLoading(false);
      }
    };

    if (sessionId) fetchFeedback();
    else setLoading(false);
  }, [sessionId]);

  // Radar chart data
  const radarData = [
    { subject: 'Confidence', value: feedback.confidence_score },
    { subject: 'Communication', value: feedback.communication_score },
    { subject: 'Content', value: feedback.content_score },
    { subject: 'Body Language', value: feedback.body_language_score },
    { subject: 'Structure', value: Math.round((feedback.content_score + feedback.communication_score) / 2) },
  ];

  // Question scores for area chart
  const questionData = feedback.question_analyses.map((q, i) => ({
    question: `Q${i + 1}`,
    score: q.overall_score,
    confidence: q.confidence_score,
    content: q.content_score,
  }));

  if (loading) {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center">
        <div className="text-center">
          <div className="thinking-dots mb-4 flex justify-center gap-1">
            <span /><span /><span />
          </div>
          <p className="text-white/50">Generating your feedback report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen mesh-bg">
      {/* Header */}
      <div className="border-b border-white/[0.06] px-6 py-4 flex items-center justify-between sticky top-0 z-30 bg-neural-900/80 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Brain className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-display font-bold">Interview<span className="gradient-text">IQ</span></span>
        </Link>
        <Link href="/interview" className="btn-primary text-sm py-2.5 flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" />
          Practice Again
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Hero section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <p className="section-label">Interview Report</p>
            <span className={`text-xs px-3 py-1 rounded-full font-medium border ${
              feedback.performance_level === 'Excellent' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' :
              feedback.performance_level === 'Good' ? 'text-brand-400 border-brand-500/30 bg-brand-500/10' :
              'text-amber-400 border-amber-500/30 bg-amber-500/10'
            }`}>
              {feedback.performance_level}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-display mb-3">
            Your Performance<br />
            <span className="gradient-text">Analysis</span>
          </h1>
          <p className="text-white/50 max-w-xl">{feedback.encouragement_message}</p>
        </motion.div>

        {/* Score overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-8 mb-6"
        >
          <div className="flex flex-col md:flex-row items-center gap-10">
            {/* Overall score */}
            <div className="flex flex-col items-center gap-3 flex-shrink-0">
              <ScoreRing score={feedback.overall_score} size={160} label="" />
              <div className="text-center">
                <div className="text-xl font-display font-bold text-white">Overall Score</div>
                <div className={`text-sm font-medium ${getScoreColor(feedback.overall_score)}`}>
                  {feedback.performance_level} Performance
                </div>
              </div>
            </div>

            {/* Individual scores */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: "Confidence", score: feedback.confidence_score, icon: Zap },
                { label: "Communication", score: feedback.communication_score, icon: MessageSquare },
                { label: "Content", score: feedback.content_score, icon: Brain },
                { label: "Body Language", score: feedback.body_language_score, icon: Eye },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <item.icon className={`w-5 h-5 mx-auto mb-2 ${getScoreColor(item.score)}`} />
                  <div className={`text-3xl font-display font-bold ${getScoreColor(item.score)}`}>
                    {item.score}
                  </div>
                  <div className="text-xs text-white/40 mt-1">{item.label}</div>
                  <div className="mt-2 h-1 bg-white/[0.06] rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${getScoreBg(item.score)}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.score}%` }}
                      transition={{ delay: 0.5, duration: 1 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Charts row */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Radar chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <h3 className="font-display text-lg mb-4">Skill Radar</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                <Radar name="Score" dataKey="value" stroke="#6068f4" fill="#6068f4" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Question scores area chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <h3 className="font-display text-lg mb-4">Score Per Question</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={questionData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6068f4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6068f4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="question" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="score" stroke="#6068f4" fill="url(#scoreGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Strengths & Areas */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-display text-lg">Your Strengths</h3>
            </div>
            <div className="flex flex-col gap-3">
              {feedback.strengths.map((strength, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-start gap-3 text-sm"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-white/70">{strength}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <AlertCircle className="w-5 h-5 text-amber-400" />
              <h3 className="font-display text-lg">Areas to Improve</h3>
            </div>
            <div className="flex flex-col gap-3">
              {feedback.areas_for_improvement.map((area, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45 + i * 0.1 }}
                  className="flex items-start gap-3 text-sm"
                >
                  <div className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-amber-400 text-[10px] font-bold">{i + 1}</span>
                  </div>
                  <span className="text-white/70">{area}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Question by question breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="glass-card p-6 mb-6"
        >
          <h3 className="font-display text-lg mb-5">Question Breakdown</h3>
          <div className="flex flex-col gap-3">
            {feedback.question_analyses.map((q, i) => (
              <div key={i} className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs text-brand-400 font-mono mb-1 block">Q{i + 1}</span>
                    <p className="text-sm text-white/80 mb-2">{q.question}</p>
                    <div className="flex items-center gap-4 text-xs text-white/40">
                      <span>⏱ {q.duration}s</span>
                      <span>🔤 Fillers: {q.filler_words}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className={`text-2xl font-display font-bold ${getScoreColor(q.overall_score)}`}>
                        {q.overall_score}
                      </div>
                      <div className="text-[10px] text-white/30">/100</div>
                    </div>
                    <div className={`w-2 h-10 rounded-full ${getScoreBg(q.overall_score)} opacity-40`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Action plan + Resources */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card border-brand-500/20 p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-brand-400" />
              <h3 className="font-display text-lg">Your Action Plan</h3>
            </div>
            <p className="text-white/60 text-sm leading-relaxed mb-5">{feedback.personalized_action_plan}</p>
            <div className="flex flex-col gap-2">
              {feedback.next_steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <div className={`w-5 h-5 rounded-full bg-brand-500/20 border border-brand-500/30 
                    flex items-center justify-center text-[10px] text-brand-400 font-bold flex-shrink-0`}>
                    {i + 1}
                  </div>
                  <span className="text-white/70">{step}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-accent-400" />
              <h3 className="font-display text-lg">Recommended Resources</h3>
            </div>
            <div className="flex flex-col gap-3">
              {feedback.recommended_resources.map((resource, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-white/60">
                  <ChevronRight className="w-4 h-4 text-accent-400 flex-shrink-0 mt-0.5" />
                  {resource}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom CTAs */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/interview">
            <motion.button
              className="btn-primary flex items-center gap-2 px-8 py-4 text-lg"
              whileHover={{ scale: 1.03 }}
            >
              <RotateCcw className="w-5 h-5" />
              Practice Again
            </motion.button>
          </Link>
          <Link href="/dashboard">
            <button className="btn-secondary flex items-center gap-2 px-8 py-4 text-lg">
              <BarChart3 className="w-5 h-5" />
              View Dashboard
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

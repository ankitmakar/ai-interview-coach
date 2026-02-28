"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function ScoreRing({ score, label, color, size = 120 }: { score: number; label: string; color: string; size?: number }) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="progress-ring">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#252535" strokeWidth={8} />
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke={color} strokeWidth={8}
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.5s ease', filter: `drop-shadow(0 0 8px ${color}60)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black" style={{ color, fontFamily: 'Syne, sans-serif' }}>{score}</span>
          <span className="text-xs text-gray-500">/ 100</span>
        </div>
      </div>
      <span className="text-xs font-semibold text-gray-400">{label}</span>
    </div>
  );
}

export default function ResultsPage() {
  const { sessionId } = useParams() as { sessionId: string };
  const router = useRouter();
  const [feedback, setFeedback] = useState<any>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "details" | "tips">("overview");

  useEffect(() => {
    const load = async () => {
      try {
        const [fb, sess] = await Promise.all([
          axios.get(`${API}/api/feedback/${sessionId}`),
          axios.get(`${API}/api/sessions/${sessionId}`)
        ]);
        setFeedback(fb.data);
        setSession(sess.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="text-center">
          <div className="flex gap-1 justify-center mb-4">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="waveform-bar"
                style={{ height: `${Math.random() * 30 + 10}px`, animationDelay: `${i * 0.06}s` }} />
            ))}
          </div>
          <p className="text-gray-500 text-sm">Loading your feedback report...</p>
        </div>
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Feedback not ready yet</p>
          <button onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg text-sm text-purple-400 border border-purple-400/30">
            Refresh
          </button>
        </div>
      </div>
    );
  }

  const getScoreColor = (s: number) => s >= 80 ? '#39ff9c' : s >= 65 ? '#4dcfff' : s >= 50 ? '#ffe04d' : '#ff4d4d';
  const getScoreLabel = (s: number) => s >= 80 ? 'Excellent' : s >= 65 ? 'Good' : s >= 50 ? 'Fair' : 'Needs Work';

  const chartData = feedback.answer_quality_scores?.map((q: any) => ({
    name: `Q${q.question_num}`,
    score: q.score,
  })) || [];

  return (
    <main className="min-h-screen bg-void text-white">
      {/* Hero score banner */}
      <div className="relative py-20 px-6 text-center overflow-hidden"
        style={{ background: 'linear-gradient(180deg, rgba(124,106,247,0.08) 0%, transparent 100%)' }}>
        <div className="absolute inset-0 grid-bg opacity-30" />

        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-48 blur-3xl opacity-20 pointer-events-none"
          style={{ background: `radial-gradient(ellipse, ${getScoreColor(feedback.overall_score)}, transparent)` }} />

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <Link href="/" className="text-gray-500 text-sm hover:text-gray-300 transition-colors inline-block mb-6">
            ← Back to Home
          </Link>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-6 border"
            style={{ background: 'rgba(57,255,156,0.1)', borderColor: 'rgba(57,255,156,0.3)', color: '#39ff9c' }}>
            ✅ Interview Complete
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
            <span style={{ color: getScoreColor(feedback.overall_score) }}>{feedback.overall_score}</span>
            <span className="text-white">/100</span>
          </h1>
          <p className="text-2xl font-bold text-gray-300 mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
            {getScoreLabel(feedback.overall_score)} Performance
          </p>
          {session && (
            <p className="text-gray-500">
              {session.user_name} · {session.job_role} · {session.interview_type} interview
            </p>
          )}

          {/* Score rings */}
          <div className="flex items-center justify-center gap-10 mt-10">
            <ScoreRing score={feedback.confidence_score} label="Confidence" color="#7c6af7" />
            <ScoreRing score={feedback.clarity_score} label="Clarity" color="#4dcfff" size={140} />
            <ScoreRing score={feedback.overall_score} label="Overall" color={getScoreColor(feedback.overall_score)} />
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-6 pb-20">
        <div className="flex gap-2 mb-8 p-1 rounded-xl w-fit"
          style={{ background: '#0a0a0f', border: '1px solid #252535' }}>
          {(["overview", "details", "tips"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
              style={{
                background: activeTab === tab ? '#7c6af7' : 'transparent',
                color: activeTab === tab ? 'white' : '#888',
              }}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Summary */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>📋 Summary</h3>
              <p className="text-gray-300 leading-relaxed">{feedback.summary}</p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Words", val: feedback.word_count?.toLocaleString(), icon: "📝", color: "#4dcfff" },
                { label: "Filler Words", val: feedback.filler_word_count, icon: "😶", color: feedback.filler_word_count > 10 ? "#ff4d4d" : "#39ff9c" },
                { label: "Avg. Length", val: `${feedback.avg_response_length} words`, icon: "📏", color: "#ffe04d" },
                { label: "Confidence", val: `${feedback.confidence_score}%`, icon: "💪", color: "#7c6af7" },
              ].map(stat => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-4 text-center">
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <div className="text-xl font-black" style={{ color: stat.color, fontFamily: 'Syne, sans-serif' }}>{stat.val}</div>
                  <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Answer quality chart */}
            {chartData.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>📈 Answer Quality Per Question</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#252535" />
                    <XAxis dataKey="name" stroke="#666" fontSize={12} />
                    <YAxis stroke="#666" fontSize={12} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: '#1a1a28', border: '1px solid #252535', borderRadius: 8, color: '#e8e8f0' }}
                    />
                    <Bar dataKey="score" fill="#7c6af7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Filler words */}
            {feedback.filler_words && Object.keys(feedback.filler_words).length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>🔍 Filler Words Detected</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(feedback.filler_words).map(([word, count]: [string, any]) => (
                    <span key={word} className="px-3 py-1 rounded-full text-sm"
                      style={{
                        background: count > 3 ? 'rgba(255,77,77,0.15)' : 'rgba(255,224,77,0.1)',
                        border: `1px solid ${count > 3 ? 'rgba(255,77,77,0.3)' : 'rgba(255,224,77,0.2)'}`,
                        color: count > 3 ? '#ff8080' : '#ffe04d',
                      }}>
                      "{word}" ×{count}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "details" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Strengths */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4 text-green-400" style={{ fontFamily: 'Syne, sans-serif' }}>✅ Strengths</h3>
              <div className="space-y-3">
                {feedback.strengths?.map((s: string, i: number) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3 p-3 rounded-lg"
                    style={{ background: 'rgba(57,255,156,0.06)', border: '1px solid rgba(57,255,156,0.15)' }}>
                    <span className="text-green-400 mt-0.5">→</span>
                    <span className="text-gray-300 text-sm">{s}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Improvements */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4 text-yellow-400" style={{ fontFamily: 'Syne, sans-serif' }}>⚠️ Areas to Improve</h3>
              <div className="space-y-3">
                {feedback.improvements?.map((s: string, i: number) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3 p-3 rounded-lg"
                    style={{ background: 'rgba(255,224,77,0.06)', border: '1px solid rgba(255,224,77,0.15)' }}>
                    <span className="text-yellow-400 mt-0.5">→</span>
                    <span className="text-gray-300 text-sm">{s}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Detailed feedback */}
            {feedback.detailed_feedback && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>📄 Detailed Analysis</h3>
                <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{feedback.detailed_feedback}</div>
              </div>
            )}

            {/* Per-question feedback */}
            {feedback.answer_quality_scores?.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>💬 Per-Question Breakdown</h3>
                <div className="space-y-3">
                  {feedback.answer_quality_scores.map((q: any, i: number) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-lg" style={{ background: 'rgba(37,37,53,0.5)' }}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: 'rgba(124,106,247,0.2)', color: '#a89cf8' }}>
                        Q{q.question_num}
                      </div>
                      <div className="flex-1">
                        <div className="h-1.5 rounded-full bg-white/5">
                          <div className="h-full rounded-full transition-all"
                            style={{ width: `${q.score}%`, background: getScoreColor(q.score) }} />
                        </div>
                      </div>
                      <div className="text-sm font-bold w-10 text-right" style={{ color: getScoreColor(q.score) }}>
                        {q.score}
                      </div>
                      <div className="text-xs text-gray-400 flex-1">{q.brief_feedback}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "tips" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-6 gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>🎯 Personalized Action Plan</h3>
              <div className="space-y-4">
                {feedback.tips?.map((tip: string, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.12 }}
                    className="flex items-start gap-4 p-4 rounded-xl"
                    style={{ background: 'rgba(124,106,247,0.07)', border: '1px solid rgba(124,106,247,0.15)' }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #7c6af7, #4dcfff)', color: 'white' }}>
                      {i + 1}
                    </div>
                    <div className="text-gray-300 text-sm leading-relaxed">{tip}</div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* General interview tips */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>📚 General Interview Resources</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { icon: "🎯", title: "STAR Method", desc: "Structure behavioral answers: Situation → Task → Action → Result" },
                  { icon: "🗣️", title: "Reduce Fillers", desc: "Practice pausing instead of saying 'um' or 'uh'" },
                  { icon: "📊", title: "Quantify Impact", desc: "Use numbers: 'Reduced load time by 40%' beats 'made it faster'" },
                  { icon: "🔍", title: "Research", desc: "Know the company, their stack, and recent news before interviews" },
                ].map(tip => (
                  <div key={tip.title} className="p-4 rounded-lg" style={{ background: 'rgba(37,37,53,0.5)' }}>
                    <div className="text-xl mb-2">{tip.icon}</div>
                    <div className="font-semibold text-sm text-white mb-1">{tip.title}</div>
                    <div className="text-xs text-gray-400">{tip.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* CTA */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/setup">
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: '0 12px 40px rgba(124,106,247,0.4)' }}
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-bold text-white btn-primary">
              🔄 Practice Again
            </motion.button>
          </Link>
          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.02 }}
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-semibold border text-gray-300 hover:text-white transition-all"
              style={{ borderColor: '#252535' }}>
              📊 View Dashboard
            </motion.button>
          </Link>
        </div>
      </div>
    </main>
  );
}

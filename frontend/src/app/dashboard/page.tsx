"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function DashboardPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get(`${API}/api/sessions/`);
        setSessions(data.reverse());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const completedSessions = sessions.filter(s => s.status === "completed" && s.feedback);
  const avgScore = completedSessions.length
    ? Math.round(completedSessions.reduce((a, s) => a + (s.feedback?.overall_score || 0), 0) / completedSessions.length)
    : 0;

  const chartData = completedSessions.slice(0, 8).reverse().map((s, i) => ({
    name: `S${i + 1}`,
    score: s.feedback?.overall_score || 0,
    confidence: s.feedback?.confidence_score || 0,
  }));

  const getScoreColor = (s: number) => s >= 80 ? '#39ff9c' : s >= 65 ? '#4dcfff' : s >= 50 ? '#ffe04d' : '#ff4d4d';

  return (
    <main className="min-h-screen bg-void text-white">
      {/* Header */}
      <header className="px-8 py-5 flex items-center justify-between"
        style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #252535' }}>
        <Link href="/" className="text-xl font-black gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>
          ⚡ InterviewIQ
        </Link>
        <Link href="/setup">
          <motion.button
            whileHover={{ scale: 1.03 }}
            className="px-5 py-2 rounded-lg text-sm font-semibold btn-primary text-white">
            + New Interview
          </motion.button>
        </Link>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Total Sessions", val: sessions.length, icon: "🎙️", color: "#7c6af7" },
            { label: "Completed", val: completedSessions.length, icon: "✅", color: "#39ff9c" },
            { label: "Avg. Score", val: avgScore || "—", icon: "📊", color: getScoreColor(avgScore) },
            { label: "In Progress", val: sessions.filter(s => s.status === "active").length, icon: "⏳", color: "#ffe04d" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-5">
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="text-3xl font-black" style={{ color: stat.color, fontFamily: 'Syne, sans-serif' }}>{stat.val}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Progress chart */}
        {chartData.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6 mb-8">
            <h3 className="text-lg font-bold mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>
              📈 Score Progress
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252535" />
                <XAxis dataKey="name" stroke="#555" fontSize={12} />
                <YAxis stroke="#555" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: '#1a1a28', border: '1px solid #252535', borderRadius: 8, color: '#e8e8f0' }}
                />
                <Line type="monotone" dataKey="score" stroke="#7c6af7" strokeWidth={2} dot={{ fill: '#7c6af7', r: 4 }} name="Overall" />
                <Line type="monotone" dataKey="confidence" stroke="#4dcfff" strokeWidth={2} dot={{ fill: '#4dcfff', r: 4 }} name="Confidence" />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Sessions list */}
        <div>
          <h2 className="text-xl font-black mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>All Sessions</h2>
          {loading ? (
            <div className="text-center py-20 text-gray-500">Loading sessions...</div>
          ) : sessions.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-16 text-center">
              <div className="text-5xl mb-4">🎤</div>
              <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>No sessions yet</h3>
              <p className="text-gray-500 mb-6">Start your first mock interview to see your progress here</p>
              <Link href="/setup">
                <button className="px-6 py-3 rounded-xl text-sm font-bold text-white btn-primary">
                  Start First Interview →
                </button>
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {sessions.map((s, i) => (
                <motion.div
                  key={s.session_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-4 flex items-center justify-between hover:border-purple-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                      style={{ background: 'rgba(124,106,247,0.15)' }}>
                      {s.interview_type === "technical" ? "💻" : s.interview_type === "hr" ? "🤝" : s.interview_type === "behavioral" ? "🧠" : "⚗️"}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{s.job_role}</div>
                      <div className="text-xs text-gray-500">
                        {s.user_name} · {s.interview_type} · {s.experience_level} · {new Date(s.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {s.feedback ? (
                      <div className="text-right">
                        <div className="text-xl font-black" style={{ color: getScoreColor(s.feedback.overall_score), fontFamily: 'Syne, sans-serif' }}>
                          {s.feedback.overall_score}
                        </div>
                        <div className="text-xs text-gray-500">score</div>
                      </div>
                    ) : (
                      <span className="text-xs px-2 py-1 rounded-full"
                        style={{ background: 'rgba(255,224,77,0.1)', color: '#ffe04d', border: '1px solid rgba(255,224,77,0.2)' }}>
                        In Progress
                      </span>
                    )}
                    {s.feedback ? (
                      <Link href={`/results/${s.session_id}`}>
                        <button className="px-4 py-2 rounded-lg text-xs font-semibold transition-all"
                          style={{ background: 'rgba(124,106,247,0.15)', color: '#a89cf8', border: '1px solid rgba(124,106,247,0.25)' }}>
                          View Results →
                        </button>
                      </Link>
                    ) : (
                      <Link href={`/interview/${s.session_id}`}>
                        <button className="px-4 py-2 rounded-lg text-xs font-semibold transition-all"
                          style={{ background: 'rgba(57,255,156,0.1)', color: '#39ff9c', border: '1px solid rgba(57,255,156,0.2)' }}>
                          Continue →
                        </button>
                      </Link>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

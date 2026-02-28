"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import {
  Brain, BarChart3, TrendingUp, Trophy, Clock, Play,
  Calendar, ChevronRight, Star, Flame, Target, Award
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid
} from "recharts";

const progressData = [
  { date: "Jan 10", score: 52 },
  { date: "Jan 15", score: 61 },
  { date: "Jan 20", score: 68 },
  { date: "Jan 25", score: 72 },
  { date: "Feb 1", score: 75 },
  { date: "Feb 10", score: 81 },
  { date: "Feb 20", score: 87 },
];

const recentSessions = [
  { id: "s1", type: "Behavioral", role: "Software Engineer", score: 87, date: "Feb 20", difficulty: "Medium" },
  { id: "s2", type: "Technical", role: "Backend Developer", score: 75, date: "Feb 15", difficulty: "Hard" },
  { id: "s3", type: "HR Round", role: "Full Stack Dev", score: 82, date: "Feb 10", difficulty: "Easy" },
  { id: "s4", type: "Resume Based", role: "SDE", score: 71, date: "Feb 5", difficulty: "Medium" },
];

function getScoreColor(score: number) {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 65) return 'text-brand-400';
  return 'text-amber-400';
}

function getScoreBg(score: number) {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 65) return 'bg-brand-500';
  return 'bg-amber-500';
}

export default function DashboardPage() {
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
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/dashboard" className="text-white font-medium">Dashboard</Link>
          <Link href="/interview" className="text-white/40 hover:text-white transition-colors">Practice</Link>
        </nav>
        <Link href="/interview" className="btn-primary text-sm py-2.5 flex items-center gap-1.5">
          <Play className="w-3.5 h-3.5 fill-white" />
          New Interview
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-brand-500/30">
              <Image
                src="https://randomuser.me/api/portraits/men/52.jpg"
                alt="User"
                fill className="object-cover"
              />
            </div>
            <div>
              <p className="text-white/40 text-sm">Welcome back,</p>
              <h1 className="text-3xl font-display">Your Progress Dashboard</h1>
            </div>
          </div>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Avg Score", value: "81", icon: BarChart3, color: "text-brand-400", sub: "↑ 12 pts this month" },
            { label: "Sessions Done", value: "12", icon: Trophy, color: "text-amber-400", sub: "4 this week" },
            { label: "Practice Streak", value: "7d", icon: Flame, color: "text-orange-400", sub: "Keep it up!" },
            { label: "Best Score", value: "94", icon: Star, color: "text-emerald-400", sub: "Technical round" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-5"
            >
              <stat.icon className={`w-5 h-5 ${stat.color} mb-3`} />
              <div className={`text-3xl font-display font-bold ${stat.color} mb-1`}>{stat.value}</div>
              <div className="text-sm text-white/60 mb-1">{stat.label}</div>
              <div className="text-xs text-white/30">{stat.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Progress chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-xl">Score Progress</h2>
              <p className="text-white/40 text-sm">Your improvement over time</p>
            </div>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs text-emerald-400 font-medium">+35 pts growth</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={progressData}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 100]} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a1a27', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', color: '#fff' }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#6068f4"
                strokeWidth={2.5}
                dot={{ fill: '#6068f4', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#f97316' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent sessions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl">Recent Sessions</h2>
            <Link href="/interview" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
              New session <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {recentSessions.map((session, i) => (
              <Link key={session.id} href={`/results/${session.id}`}>
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.08 }}
                  className="glass-card-hover p-4 flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-brand-400" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{session.type} Interview</div>
                      <div className="text-xs text-white/40">{session.role} · {session.difficulty} · {session.date}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`text-2xl font-display font-bold ${getScoreColor(session.score)}`}>
                      {session.score}
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/60 transition-colors" />
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* CTA to practice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card border-brand-500/20 p-8 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center mx-auto mb-4 shadow-glow">
            <Target className="w-7 h-7 text-white" />
          </div>
          <h3 className="text-2xl font-display mb-2">Ready for today's practice?</h3>
          <p className="text-white/50 mb-6">Consistency is the key. Even 20 minutes of practice daily makes a huge difference.</p>
          <Link href="/interview">
            <motion.button
              className="btn-primary px-8 py-4 text-lg flex items-center gap-2 mx-auto"
              whileHover={{ scale: 1.03 }}
            >
              <Play className="w-5 h-5 fill-white" />
              Start Practice Session
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

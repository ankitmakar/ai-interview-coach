"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

const FEATURES = [
  {
    icon: "🎥",
    title: "Live Video Practice",
    desc: "Real-time mock interviews with webcam recording and instant playback",
    color: "#7c6af7"
  },
  {
    icon: "🧠",
    title: "Gemini AI Interviewer",
    desc: "Powered by Google Gemini — asks dynamic, role-specific follow-ups",
    color: "#4dcfff"
  },
  {
    icon: "📝",
    title: "Speech Transcription",
    desc: "Whisper AI converts your spoken answers to text in seconds",
    color: "#39ff9c"
  },
  {
    icon: "📊",
    title: "Confidence Analytics",
    desc: "Filler word detection, clarity scoring, and speaking pattern analysis",
    color: "#ffe04d"
  },
  {
    icon: "👀",
    title: "Body Language AI",
    desc: "Eye contact and posture detection powered by MediaPipe",
    color: "#ff4d9e"
  },
  {
    icon: "🧾",
    title: "Resume-Based Mode",
    desc: "Upload your resume for hyper-personalized interview questions",
    color: "#f0c060"
  },
];

const ROLES = ["Software Engineer", "Data Scientist", "Product Manager", "UX Designer", "DevOps Engineer", "ML Engineer"];

const STATS = [
  { value: "8", label: "Questions Per Session", suffix: "" },
  { value: "3", label: "AI Models Working", suffix: "+" },
  { value: "95", label: "Accuracy Rate", suffix: "%" },
  { value: "10", label: "Interview Types", suffix: "+" },
];

export default function HomePage() {
  const [activeRole, setActiveRole] = useState(0);

  return (
    <main className="min-h-screen bg-void text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-8 py-5 flex items-center justify-between"
        style={{ background: 'rgba(5,5,8,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(37,37,53,0.5)' }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
            style={{ background: 'linear-gradient(135deg, #7c6af7, #4dcfff)' }}>
            ⚡
          </div>
          <span className="text-xl font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>InterviewIQ</span>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }}
          className="flex items-center gap-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">Dashboard</Link>
          <Link href="/setup" className="px-5 py-2 rounded-lg text-sm font-semibold btn-primary text-white">
            Start Practice →
          </Link>
        </motion.div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20 grid-bg">
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #7c6af7, transparent)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl"
          style={{ background: 'radial-gradient(circle, #4dcfff, transparent)' }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-5xl relative z-10">

          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm mb-8 border"
            style={{ background: 'rgba(124,106,247,0.1)', borderColor: 'rgba(124,106,247,0.3)', color: '#a89cf8' }}>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Powered by Google Gemini + Whisper AI
          </motion.div>

          {/* Main heading */}
          <h1 className="text-6xl md:text-8xl font-black mb-6 leading-none tracking-tight"
            style={{ fontFamily: 'Syne, sans-serif' }}>
            Ace Your
            <span className="block gradient-text">Next Interview</span>
          </h1>

          <p className="text-xl text-gray-400 mb-4 max-w-2xl mx-auto leading-relaxed">
            Practice with an AI interviewer that asks real questions, analyzes your answers,
            and gives you personalized feedback — just like the real thing.
          </p>

          {/* Role ticker */}
          <div className="flex items-center justify-center gap-3 mb-12 text-sm text-gray-500">
            <span>Optimized for</span>
            <motion.span
              key={activeRole}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="font-semibold"
              style={{ color: '#7c6af7' }}
              onAnimationComplete={() => {
                setTimeout(() => setActiveRole(p => (p + 1) % ROLES.length), 1500);
              }}>
              {ROLES[activeRole]}
            </motion.span>
            <span>roles and more</span>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/setup">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 12px 40px rgba(124,106,247,0.5)' }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-4 rounded-xl text-lg font-bold text-white btn-primary">
                Start Free Mock Interview →
              </motion.button>
            </Link>
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.02 }}
                className="px-8 py-4 rounded-xl text-lg font-semibold border text-gray-300 hover:text-white hover:border-gray-500 transition-all"
                style={{ borderColor: '#252535' }}>
                View Dashboard
              </motion.button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="glass-card-light p-4 text-center">
                <div className="text-3xl font-black gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-600 text-sm flex flex-col items-center gap-2">
          <span>scroll to explore</span>
          <div className="w-px h-8 bg-gradient-to-b from-gray-600 to-transparent" />
        </motion.div>
      </section>

      {/* Mock UI Preview */}
      <section className="py-24 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-card p-3 glow-purple">
            {/* Fake browser bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <div className="w-3 h-3 rounded-full bg-green-500/60" />
              <div className="ml-4 px-4 py-1 rounded bg-white/5 text-xs text-gray-500 font-mono">
                localhost:3000/interview
              </div>
            </div>
            {/* Fake interview UI */}
            <div className="grid grid-cols-3 gap-4 p-4">
              {/* Video feed mockup */}
              <div className="col-span-2 rounded-xl overflow-hidden aspect-video relative"
                style={{ background: 'linear-gradient(135deg, #12121a, #1a1a28)' }}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-4xl"
                      style={{ background: 'rgba(124,106,247,0.2)', border: '2px solid rgba(124,106,247,0.4)' }}>
                      👤
                    </div>
                    <div className="flex items-center gap-2 justify-center">
                      <div className="w-2 h-2 rounded-full bg-red-500 recording-pulse" />
                      <span className="text-xs text-red-400 font-mono">REC 02:34</span>
                    </div>
                  </div>
                </div>
                {/* Waveform */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-end gap-1">
                  {[...Array(20)].map((_, i) => (
                    <div key={i} className="waveform-bar"
                      style={{ height: `${Math.random() * 30 + 8}px`, animationDelay: `${i * 0.08}s` }} />
                  ))}
                </div>
              </div>
              {/* AI chat panel */}
              <div className="rounded-xl p-4 flex flex-col gap-3" style={{ background: '#0a0a0f', border: '1px solid #252535' }}>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">AI Interviewer</div>
                <div className="flex-1 space-y-3">
                  <div className="p-3 rounded-lg text-xs text-gray-300" style={{ background: 'rgba(124,106,247,0.1)', border: '1px solid rgba(124,106,247,0.2)' }}>
                    "Tell me about a time you solved a complex technical problem under pressure."
                  </div>
                  <div className="p-3 rounded-lg text-xs text-gray-300" style={{ background: 'rgba(37,37,53,0.5)' }}>
                    <span className="text-green-400">You:</span> "During my internship, we had a production outage..."
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: 'rgba(124,106,247,0.08)' }}>
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            </div>
            {/* Score bar */}
            <div className="px-4 pb-4 grid grid-cols-3 gap-3">
              {[{ label: "Confidence", val: 78, color: "#7c6af7" }, { label: "Clarity", val: 85, color: "#4dcfff" }, { label: "Eye Contact", val: 92, color: "#39ff9c" }].map(m => (
                <div key={m.label} className="glass-card-light p-3">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-gray-400">{m.label}</span>
                    <span className="font-bold" style={{ color: m.color }}>{m.val}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5">
                    <div className="h-full rounded-full transition-all" style={{ width: `${m.val}%`, background: m.color }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <div className="text-sm text-gray-500 uppercase tracking-widest mb-4">Everything You Need</div>
            <h2 className="text-5xl font-black" style={{ fontFamily: 'Syne, sans-serif' }}>
              Built for <span className="gradient-text">Serious Candidates</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4, borderColor: feature.color + '40' }}
                className="glass-card p-6 cursor-default transition-all duration-300">
                <div className="text-3xl mb-4">{feature.icon}</div>
                <div className="w-12 h-0.5 mb-4 rounded" style={{ background: feature.color }} />
                <h3 className="text-lg font-bold mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6" style={{ background: 'rgba(124,106,247,0.03)' }}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-sm text-gray-500 uppercase tracking-widest mb-4">The Process</div>
          <h2 className="text-5xl font-black mb-16" style={{ fontFamily: 'Syne, sans-serif' }}>
            How It <span className="gradient-text">Works</span>
          </h2>
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-px h-full bg-gradient-to-b from-purple-500/40 to-transparent hidden md:block" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { step: "01", title: "Set Up Your Session", desc: "Choose your target role, experience level, and interview type. Optionally upload your resume.", icon: "⚙️" },
                { step: "02", title: "AI Starts Interviewing", desc: "Gemini AI asks you real, role-specific questions just like a human recruiter would.", icon: "🎤" },
                { step: "03", title: "Answer & Record", desc: "Respond naturally on camera. Whisper transcribes everything in real-time.", icon: "🎥" },
                { step: "04", title: "Get Your Report", desc: "Receive detailed feedback on confidence, clarity, filler words, and improvement tips.", icon: "📊" },
              ].map((item, i) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="glass-card p-6 text-left flex gap-5 relative">
                  <div className="text-3xl flex-shrink-0">{item.icon}</div>
                  <div>
                    <div className="text-xs font-mono text-purple-400 mb-2">{item.step}</div>
                    <h3 className="text-lg font-bold mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>{item.title}</h3>
                    <p className="text-sm text-gray-400">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto">
          <h2 className="text-6xl font-black mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>
            Ready to <span className="gradient-text">Level Up?</span>
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Stop wondering how you'll perform. Start practicing with AI today.
          </p>
          <Link href="/setup">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 20px 60px rgba(124,106,247,0.5)' }}
              whileTap={{ scale: 0.98 }}
              className="px-10 py-5 rounded-xl text-xl font-bold text-white btn-primary animate-pulse-glow">
              🚀 Begin Free Interview Session
            </motion.button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-8 border-t text-center text-sm text-gray-600"
        style={{ borderColor: '#252535' }}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <span>⚡</span>
          <span className="font-bold text-gray-400" style={{ fontFamily: 'Syne, sans-serif' }}>InterviewIQ</span>
        </div>
        <p>Built with Next.js, FastAPI, Gemini AI, Whisper & MongoDB</p>
      </footer>
    </main>
  );
}

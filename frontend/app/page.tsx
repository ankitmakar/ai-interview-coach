"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  Brain, Mic, Video, BarChart3, Eye, MessageSquare, 
  ChevronRight, Star, ArrowRight, Zap, Shield, Trophy,
  Play, CheckCircle2, Sparkles, TrendingUp, Users, Clock
} from "lucide-react";

// =============================================
// DATA
// =============================================

const stats = [
  { value: "94%", label: "Interview success rate", icon: Trophy },
  { value: "50K+", label: "Interviews practiced", icon: Users },
  { value: "4.9★", label: "Average rating", icon: Star },
  { value: "< 24h", label: "To see improvement", icon: Clock },
];

const features = [
  {
    icon: Brain,
    title: "Gemini AI Interviewer",
    description: "Dynamic questions that adapt to your answers. Experience interviews that feel genuinely challenging and realistic.",
    color: "from-violet-500 to-brand-500",
    delay: 0
  },
  {
    icon: Mic,
    title: "Speech Analysis",
    description: "Whisper AI transcribes every word. We track pace, filler words, clarity, and vocabulary richness in real time.",
    color: "from-brand-500 to-cyan-500",
    delay: 0.1
  },
  {
    icon: Eye,
    title: "Body Language AI",
    description: "MediaPipe vision analyzes eye contact, posture, head stability, and facial expressions frame by frame.",
    color: "from-cyan-500 to-emerald-500",
    delay: 0.2
  },
  {
    icon: BarChart3,
    title: "Deep Confidence Scoring",
    description: "Multi-dimensional scoring across 12+ metrics. Know exactly what to improve after every practice session.",
    color: "from-emerald-500 to-accent-500",
    delay: 0.3
  },
  {
    icon: MessageSquare,
    title: "Instant Detailed Feedback",
    description: "Receive structured feedback with specific improvement tips, model answer hints, and a personalized action plan.",
    color: "from-accent-500 to-rose-500",
    delay: 0.4
  },
  {
    icon: Video,
    title: "Resume-Based Interviews",
    description: "Upload your CV and get questions tailored to your actual experience, skills, and target role.",
    color: "from-rose-500 to-violet-500",
    delay: 0.5
  },
];

const interviewTypes = [
  { label: "Behavioral", icon: "🧠", desc: "STAR method, soft skills" },
  { label: "Technical", icon: "💻", desc: "Role-specific deep dives" },
  { label: "HR Round", icon: "🤝", desc: "Culture fit, career goals" },
  { label: "Case Study", icon: "📊", desc: "Problem-solving scenarios" },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "SDE at Google",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    text: "I failed 3 interviews before discovering InterviewIQ. Two weeks of daily practice and I landed my dream job. The body language feedback was a game changer.",
    rating: 5,
    company: "Google"
  },
  {
    name: "Arjun Mehta",
    role: "Product Manager at Zomato",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    text: "The AI interviewer is scary accurate. It catches every 'um' and 'like', and the follow-up questions feel like real pressure. Exactly what I needed.",
    rating: 5,
    company: "Zomato"
  },
  {
    name: "Ananya Reddy",
    role: "Data Analyst at KPMG",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
    text: "As a fresher with no interview experience, this platform was invaluable. The confidence score went from 42 to 87 in just 3 weeks. Phenomenal tool.",
    rating: 5,
    company: "KPMG"
  },
];

const howItWorks = [
  { step: "01", title: "Choose Your Interview", desc: "Select type, difficulty, and target role. Upload your resume for a personalized experience.", icon: "🎯" },
  { step: "02", title: "Face the AI Interviewer", desc: "Answer dynamic questions on camera. The AI adapts based on your responses in real time.", icon: "🤖" },
  { step: "03", title: "Get Analyzed", desc: "Every word, gesture, and expression is analyzed. Speech, confidence, body language — all measured.", icon: "🔬" },
  { step: "04", title: "Improve with Insights", desc: "Receive a detailed report with scores, strengths, action plans, and specific improvement tips.", icon: "📈" },
];

// =============================================
// ANIMATED BACKGROUND ORBS
// =============================================
function BackgroundOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-brand-500/[0.07] blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent-500/[0.06] blur-[100px]" />
      <div className="absolute top-[40%] left-[50%] w-[400px] h-[400px] rounded-full bg-brand-400/[0.04] blur-[80px] -translate-x-1/2" />
      {/* Grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), 
                            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />
    </div>
  );
}

// =============================================
// NAVBAR
// =============================================
function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-neural-900/90 backdrop-blur-xl border-b border-white/[0.06]' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-glow-sm">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-display font-bold tracking-tight">
            Interview<span className="gradient-text">IQ</span>
          </span>
        </div>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-8">
          {["Features", "How it Works", "Testimonials", "Pricing"].map(item => (
            <a key={item} href={`#${item.toLowerCase().replace(/ /g, '-')}`}
              className="text-sm text-white/60 hover:text-white transition-colors duration-200">
              {item}
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <Link href="/auth" className="text-sm text-white/60 hover:text-white transition-colors">
            Sign in
          </Link>
          <Link href="/interview" className="btn-primary text-sm py-2.5 px-5">
            Start Free
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

// =============================================
// HERO SECTION
// =============================================
function HeroSection() {
  const [activeType, setActiveType] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveType(prev => (prev + 1) % interviewTypes.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-12 px-6">
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-full px-4 py-1.5 mb-8"
      >
        <Sparkles className="w-3.5 h-3.5 text-brand-400" />
        <span className="text-xs font-mono text-brand-400 tracking-wider">POWERED BY GEMINI AI + WHISPER + MEDIAPIPE</span>
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7 }}
        className="text-center text-5xl md:text-7xl font-display leading-[1.1] max-w-5xl mb-6"
      >
        The AI that{" "}
        <em className="not-italic gradient-text">interviews</em>{" "}
        you until{" "}
        <br className="hidden md:block" />
        you're{" "}
        <em className="not-italic text-white">unstoppable</em>
      </motion.h1>

      {/* Subheadline */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="text-center text-lg md:text-xl text-white/50 max-w-2xl mb-10 leading-relaxed"
      >
        Practice with a Gemini-powered AI interviewer that analyzes your speech, 
        confidence, and body language in real time. Get the job you deserve.
      </motion.p>

      {/* Interview type switcher */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="flex items-center gap-3 mb-10 flex-wrap justify-center"
      >
        {interviewTypes.map((type, i) => (
          <motion.button
            key={type.label}
            onClick={() => setActiveType(i)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
              activeType === i 
                ? 'bg-brand-500/20 border border-brand-500/40 text-brand-300 shadow-glow-sm' 
                : 'bg-white/[0.04] border border-white/[0.06] text-white/50 hover:border-white/20'
            }`}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <span>{type.icon}</span>
            <span>{type.label}</span>
          </motion.button>
        ))}
      </motion.div>

      {/* CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
        className="flex items-center gap-4 mb-16"
      >
        <Link href="/interview">
          <motion.button
            className="btn-primary flex items-center gap-2 text-base px-8 py-4"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Play className="w-4 h-4 fill-white" />
            Start Practice Interview
          </motion.button>
        </Link>
        <a href="#how-it-works">
          <button className="btn-secondary flex items-center gap-2 text-base">
            See how it works
            <ChevronRight className="w-4 h-4" />
          </button>
        </a>
      </motion.div>

      {/* Hero visual - mock interview UI */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.7, duration: 0.8 }}
        className="relative w-full max-w-5xl"
      >
        {/* Glow behind the card */}
        <div className="absolute inset-0 bg-brand-500/10 blur-3xl rounded-3xl" />
        
        <div className="relative glass-card overflow-hidden border-white/10 rounded-3xl shadow-card">
          {/* Mock interview header */}
          <div className="bg-neural-800/80 border-b border-white/[0.06] px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
              </div>
              <span className="text-sm text-white/40 font-mono">InterviewIQ — Live Session</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="recording-dot" />
              <span className="text-xs text-red-400 font-mono">LIVE</span>
            </div>
          </div>

          {/* Mock interview content */}
          <div className="grid grid-cols-2 md:grid-cols-3 divide-x divide-white/[0.05] min-h-[360px]">
            {/* AI Interviewer panel */}
            <div className="col-span-1 p-6 flex flex-col gap-4">
              <p className="section-label">AI Interviewer</p>
              <div className="flex-1 flex flex-col gap-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center mx-auto shadow-glow">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div className="glass-card p-3 text-xs text-white/70 leading-relaxed">
                  "Tell me about a time you faced a major challenge at work and how you resolved it using your technical skills."
                </div>
                <div className="flex items-center gap-1.5 justify-center">
                  <span className="text-xs text-white/40">Analyzing response</span>
                  <div className="thinking-dots">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            </div>

            {/* Video feed panel */}
            <div className="col-span-1 p-4 flex flex-col gap-3">
              <p className="section-label">Your Camera</p>
              <div className="relative flex-1 bg-neural-700/50 rounded-xl overflow-hidden min-h-[220px]">
                <Image
                  src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=300&fit=crop&crop=face"
                  alt="Interview candidate"
                  fill
                  className="object-cover"
                />
                {/* Overlay metrics */}
                <div className="absolute bottom-2 left-2 right-2 flex gap-2">
                  <div className="bg-neural-900/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs">
                    <span className="text-emerald-400">●</span> Eye: 87%
                  </div>
                  <div className="bg-neural-900/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs">
                    <span className="text-brand-400">↑</span> Posture: 91%
                  </div>
                </div>
              </div>
              {/* Waveform */}
              <div className="flex items-center gap-1 h-8 justify-center">
                {Array.from({ length: 24 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-brand-400/60 rounded-full"
                    animate={{ height: [`${Math.random() * 20 + 4}px`, `${Math.random() * 28 + 4}px`] }}
                    transition={{ duration: 0.5 + Math.random() * 0.5, repeat: Infinity, repeatType: 'reverse' }}
                  />
                ))}
              </div>
            </div>

            {/* Real-time analysis panel */}
            <div className="hidden md:flex col-span-1 p-6 flex-col gap-4">
              <p className="section-label">Live Analysis</p>
              <div className="flex flex-col gap-3 flex-1">
                {[
                  { label: "Confidence", value: 82, color: "bg-brand-500" },
                  { label: "Pace (WPM)", value: 68, color: "bg-emerald-500" },
                  { label: "Clarity", value: 91, color: "bg-cyan-500" },
                  { label: "Eye Contact", value: 87, color: "bg-violet-500" },
                  { label: "Posture", value: 93, color: "bg-accent-500" },
                ].map((metric) => (
                  <div key={metric.label} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-white/50">{metric.label}</span>
                      <span className="text-white/80 font-mono">{metric.value}%</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full ${metric.color} rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.value}%` }}
                        transition={{ delay: 0.8 + Math.random() * 0.3, duration: 1 }}
                      />
                    </div>
                  </div>
                ))}
                
                <div className="mt-auto glass-card p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span className="text-xs text-amber-400 font-medium">Filler words detected</span>
                  </div>
                  <p className="text-xs text-white/40">"um" × 2, "basically" × 1</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

// =============================================
// STATS SECTION
// =============================================
function StatsSection() {
  return (
    <section className="py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 text-center hover:border-brand-500/20 transition-all duration-300"
            >
              <stat.icon className="w-5 h-5 text-brand-400 mx-auto mb-3" />
              <div className="text-3xl font-display font-bold gradient-text mb-1">{stat.value}</div>
              <div className="text-xs text-white/40">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// =============================================
// FEATURES SECTION
// =============================================
function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="section-label mb-4">What makes us different</p>
          <h2 className="text-4xl md:text-5xl font-display mb-5">
            Every angle.<br />
            <span className="gradient-text">Every detail.</span>
          </h2>
          <p className="text-white/50 max-w-xl mx-auto text-lg">
            We don't just tell you what to say. We analyze how you say it.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: feature.delay }}
              className="glass-card-hover p-7 group"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.color} 
                flex items-center justify-center mb-5 shadow-glow-sm 
                group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-display font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// =============================================
// HOW IT WORKS
// =============================================
function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6 relative">
      <div className="absolute inset-0 bg-brand-500/[0.02]" />
      <div className="max-w-6xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="section-label mb-4">The process</p>
          <h2 className="text-4xl md:text-5xl font-display mb-5">
            From nervous to{" "}
            <span className="gradient-text">hired</span>
          </h2>
          <p className="text-white/50 max-w-xl mx-auto">
            Four simple steps that completely transform how you interview.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-6">
          {howItWorks.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative"
            >
              {/* Connector line */}
              {i < howItWorks.length - 1 && (
                <div className="hidden md:block absolute top-10 left-full w-full h-px bg-gradient-to-r from-brand-500/40 to-transparent z-10" />
              )}
              
              <div className="glass-card p-7 flex flex-col gap-4 h-full">
                <div className="text-4xl mb-2">{item.icon}</div>
                <span className="font-mono text-xs text-brand-400/60">{item.step}</span>
                <h3 className="text-lg font-display font-bold text-white">{item.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// =============================================
// INTERVIEW TYPES
// =============================================
function InterviewTypesSection() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="section-label mb-4">Practice modes</p>
            <h2 className="text-4xl md:text-5xl font-display mb-6">
              Every type of<br />
              <span className="gradient-text">interview covered</span>
            </h2>
            <p className="text-white/50 mb-8 text-lg leading-relaxed">
              Whether you're a fresher or a seasoned professional, 
              InterviewIQ adapts to your experience level and target role.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                "Behavioral STAR questions",
                "Technical deep dives",
                "Resume-based questions",
                "Group discussion prep",
                "Case study walkthroughs",
                "Culture fit scenarios"
              ].map(item => (
                <div key={item} className="flex items-center gap-2 text-sm text-white/60">
                  <CheckCircle2 className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <Link href="/interview" className="mt-8 btn-primary inline-flex items-center gap-2">
              Pick your interview type
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Right visual */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden aspect-square max-w-md mx-auto">
              <Image
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&h=600&fit=crop"
                alt="Professional interview preparation"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neural-900 via-neural-900/20 to-transparent" />
              
              {/* Floating score card */}
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-6 left-6 right-6 glass-card p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">Interview Score</span>
                  <span className="text-2xl font-display font-bold gradient-text">87/100</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Confidence", val: "91%" },
                    { label: "Content", val: "85%" },
                    { label: "Body Lang", val: "82%" },
                  ].map(m => (
                    <div key={m.label} className="bg-white/[0.04] rounded-lg p-2 text-center">
                      <div className="text-sm font-bold text-brand-300">{m.val}</div>
                      <div className="text-[10px] text-white/40">{m.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// =============================================
// TESTIMONIALS
// =============================================
function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="section-label mb-4">Success stories</p>
          <h2 className="text-4xl md:text-5xl font-display">
            Practiced here.<br />
            <span className="gradient-text">Hired everywhere.</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="glass-card-hover p-7 flex flex-col gap-5"
            >
              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              
              <p className="text-white/70 text-sm leading-relaxed italic flex-1">
                "{t.text}"
              </p>
              
              <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                <div className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-brand-500/30">
                  <Image src={t.avatar} alt={t.name} fill className="object-cover" />
                </div>
                <div>
                  <div className="font-medium text-sm text-white">{t.name}</div>
                  <div className="text-xs text-white/40">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// =============================================
// CTA SECTION
// =============================================
function CTASection() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative glass-card border-brand-500/20 p-12 md:p-20 text-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-accent-500/10" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent" />
          
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center mx-auto mb-8 shadow-glow">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-4xl md:text-6xl font-display mb-6">
              Your next interview<br />
              <span className="gradient-text">starts here.</span>
            </h2>
            <p className="text-white/50 text-lg mb-10 max-w-xl mx-auto">
              Join thousands of job seekers who built interview confidence with InterviewIQ. 
              Start your first mock interview — completely free.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link href="/interview">
                <motion.button
                  className="btn-primary text-lg px-10 py-4 flex items-center gap-2"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Play className="w-5 h-5 fill-white" />
                  Start Free Interview
                </motion.button>
              </Link>
            </div>
            <p className="text-white/30 text-sm mt-6">
              No credit card. No sign-up required to try. Just practice.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// =============================================
// FOOTER
// =============================================
function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold">Interview<span className="gradient-text">IQ</span></span>
        </div>
        <p className="text-white/30 text-sm">
          Built with Gemini AI, Whisper, and MediaPipe. Helping freshers land their dream jobs.
        </p>
        <div className="flex items-center gap-6 text-sm text-white/40">
          <a href="#" className="hover:text-white/70 transition-colors">Privacy</a>
          <a href="#" className="hover:text-white/70 transition-colors">Terms</a>
          <a href="#" className="hover:text-white/70 transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  );
}

// =============================================
// MAIN PAGE
// =============================================
export default function HomePage() {
  return (
    <main className="relative">
      <BackgroundOrbs />
      <Navbar />
      <HeroSection />
      <StatsSection />
      <FeaturesSection />
      <HowItWorks />
      <InterviewTypesSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </main>
  );
}

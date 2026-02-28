"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const ROLES = [
  "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "Data Scientist", "Machine Learning Engineer", "DevOps Engineer", "Cloud Architect",
  "Product Manager", "UX Designer", "QA Engineer", "Data Analyst",
  "Cybersecurity Analyst", "Mobile Developer", "Systems Engineer"
];

const EXPERIENCE_LEVELS = [
  { id: "fresher", label: "Fresher", desc: "0–1 years, recent graduate", icon: "🌱" },
  { id: "junior", label: "Junior", desc: "1–3 years experience", icon: "⚡" },
  { id: "mid", label: "Mid-Level", desc: "3–6 years experience", icon: "🔥" },
  { id: "senior", label: "Senior", desc: "6+ years experience", icon: "🏆" },
];

const INTERVIEW_TYPES = [
  { id: "technical", label: "Technical", desc: "DSA, system design, coding", icon: "💻" },
  { id: "hr", label: "HR Round", desc: "Culture fit, motivation, goals", icon: "🤝" },
  { id: "behavioral", label: "Behavioral", desc: "STAR method, scenarios", icon: "🧠" },
  { id: "mixed", label: "Mixed", desc: "Technical + HR combined", icon: "⚗️" },
];

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    user_name: "",
    job_role: "",
    experience_level: "",
    interview_type: "",
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles[0]) {
      setResumeFile(acceptedFiles[0]);
      toast.success("Resume uploaded!");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 1,
  });

  const handleStart = async () => {
    if (!form.user_name || !form.job_role || !form.experience_level || !form.interview_type) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const { data: session } = await axios.post(`${API}/api/sessions/create`, form);
      router.push(`/interview/${session.session_id}`);
    } catch (err) {
      toast.error("Failed to create session. Is the backend running?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 1) return form.user_name.trim().length > 0 && form.job_role;
    if (step === 2) return form.experience_level;
    if (step === 3) return form.interview_type;
    return false;
  };

  return (
    <main className="min-h-screen bg-void flex items-center justify-center px-4 grid-bg">
      {/* Background glow */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #7c6af7, transparent)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl">

        {/* Header */}
        <div className="text-center mb-10">
          <motion.a href="/" className="inline-flex items-center gap-2 text-gray-500 text-sm hover:text-gray-300 mb-6 transition-colors">
            ← Back to home
          </motion.a>
          <h1 className="text-4xl font-black mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
            Configure Your <span className="gradient-text">Interview</span>
          </h1>
          <p className="text-gray-500">Set up your session for a personalized AI interview experience</p>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className="flex items-center flex-1">
              <div className="w-full h-1 rounded-full transition-all duration-500"
                style={{ background: s <= step ? '#7c6af7' : '#252535' }} />
            </div>
          ))}
        </div>

        <div className="glass-card p-8">
          <AnimatePresence mode="wait">

            {/* Step 1: Name & Role */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-xs font-mono text-purple-400 mb-6 uppercase tracking-widest">Step 1 / 4 — Basic Info</div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Your Name</label>
                  <input
                    type="text"
                    value={form.user_name}
                    onChange={e => setForm(p => ({ ...p, user_name: e.target.value }))}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 outline-none focus:ring-2 transition-all"
                    style={{
                      background: '#0a0a0f',
                      border: '1px solid #252535',
                      fontFamily: 'Space Grotesk, sans-serif',
                      //@ts-ignore
                      '--tw-ring-color': '#7c6af7'
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-3">Target Job Role</label>
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                    {ROLES.map(role => (
                      <button
                        key={role}
                        onClick={() => setForm(p => ({ ...p, job_role: role }))}
                        className={`px-3 py-2 rounded-lg text-sm text-left transition-all ${
                          form.job_role === role
                            ? 'text-white' : 'text-gray-400 hover:text-gray-200'
                        }`}
                        style={{
                          background: form.job_role === role ? 'rgba(124,106,247,0.2)' : 'rgba(37,37,53,0.5)',
                          border: `1px solid ${form.job_role === role ? 'rgba(124,106,247,0.5)' : '#252535'}`,
                        }}>
                        {role}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Experience */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-xs font-mono text-purple-400 mb-6 uppercase tracking-widest">Step 2 / 4 — Experience Level</div>
                <div className="grid grid-cols-2 gap-4">
                  {EXPERIENCE_LEVELS.map(level => (
                    <motion.button
                      key={level.id}
                      onClick={() => setForm(p => ({ ...p, experience_level: level.id }))}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="p-5 rounded-xl text-left transition-all"
                      style={{
                        background: form.experience_level === level.id ? 'rgba(124,106,247,0.15)' : 'rgba(10,10,15,0.8)',
                        border: `2px solid ${form.experience_level === level.id ? '#7c6af7' : '#252535'}`,
                      }}>
                      <div className="text-2xl mb-2">{level.icon}</div>
                      <div className="font-bold text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{level.label}</div>
                      <div className="text-xs text-gray-400">{level.desc}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 3: Interview type */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-xs font-mono text-purple-400 mb-6 uppercase tracking-widest">Step 3 / 4 — Interview Type</div>
                <div className="grid grid-cols-2 gap-4">
                  {INTERVIEW_TYPES.map(type => (
                    <motion.button
                      key={type.id}
                      onClick={() => setForm(p => ({ ...p, interview_type: type.id }))}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="p-5 rounded-xl text-left transition-all"
                      style={{
                        background: form.interview_type === type.id ? 'rgba(124,106,247,0.15)' : 'rgba(10,10,15,0.8)',
                        border: `2px solid ${form.interview_type === type.id ? '#7c6af7' : '#252535'}`,
                      }}>
                      <div className="text-2xl mb-2">{type.icon}</div>
                      <div className="font-bold text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{type.label}</div>
                      <div className="text-xs text-gray-400">{type.desc}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 4: Resume (optional) */}
            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-xs font-mono text-purple-400 mb-6 uppercase tracking-widest">Step 4 / 4 — Resume (Optional)</div>
                <p className="text-gray-400 text-sm mb-6">Upload your resume to get personalized questions based on your experience.</p>

                <div
                  {...getRootProps()}
                  className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all mb-6"
                  style={{ borderColor: isDragActive ? '#7c6af7' : '#252535', background: isDragActive ? 'rgba(124,106,247,0.05)' : 'rgba(10,10,15,0.5)' }}>
                  <input {...getInputProps()} />
                  {resumeFile ? (
                    <div>
                      <div className="text-3xl mb-2">📄</div>
                      <p className="text-green-400 font-semibold">{resumeFile.name}</p>
                      <p className="text-gray-500 text-xs mt-1">Resume ready!</p>
                    </div>
                  ) : (
                    <div>
                      <div className="text-3xl mb-2">📁</div>
                      <p className="text-gray-300 font-semibold">Drop your resume here</p>
                      <p className="text-gray-500 text-sm mt-1">PDF or TXT format • Max 5MB</p>
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="p-4 rounded-xl" style={{ background: 'rgba(124,106,247,0.08)', border: '1px solid rgba(124,106,247,0.2)' }}>
                  <div className="text-sm font-semibold text-gray-300 mb-3">Session Summary</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="text-gray-500">Name</div><div className="text-white">{form.user_name}</div>
                    <div className="text-gray-500">Role</div><div className="text-white">{form.job_role}</div>
                    <div className="text-gray-500">Level</div><div className="text-white capitalize">{form.experience_level}</div>
                    <div className="text-gray-500">Type</div><div className="text-white capitalize">{form.interview_type}</div>
                    <div className="text-gray-500">Resume</div><div className="text-white">{resumeFile ? "✅ Uploaded" : "⏭️ Skipped"}</div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 1 ? (
              <button onClick={() => setStep(p => p - 1)}
                className="px-6 py-3 rounded-xl text-sm text-gray-400 hover:text-white transition-colors"
                style={{ border: '1px solid #252535' }}>
                ← Back
              </button>
            ) : <div />}

            {step < 4 ? (
              <motion.button
                onClick={() => canProceed() && setStep(p => p + 1)}
                whileHover={canProceed() ? { scale: 1.02 } : {}}
                disabled={!canProceed()}
                className="px-6 py-3 rounded-xl text-sm font-semibold transition-all btn-primary text-white disabled:opacity-30 disabled:cursor-not-allowed">
                Continue →
              </motion.button>
            ) : (
              <motion.button
                onClick={handleStart}
                disabled={loading}
                whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(124,106,247,0.4)' }}
                className="px-8 py-3 rounded-xl text-sm font-bold transition-all btn-primary text-white disabled:opacity-50">
                {loading ? "Starting..." : "🚀 Start Interview"}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </main>
  );
}

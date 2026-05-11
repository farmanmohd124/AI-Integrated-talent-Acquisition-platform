import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  Zap, Mic, Video, BarChart3, ShieldCheck, Clock, ArrowRight,
  Brain, Users, CheckCircle, Sparkles, Award,
} from 'lucide-react'

// ── Scroll reveal ─────────────────────────────────────────────────────────────
function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [threshold])
  return { ref, visible }
}

// ── Animated counter ──────────────────────────────────────────────────────────
function useCounter(end: number, started: boolean) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!started) return
    let raf: number
    const duration = 1800
    const startTime = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setVal(Math.floor(eased * end))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [started, end])
  return val
}

// ── Reveal wrapper ────────────────────────────────────────────────────────────
function Reveal({ children, delay = 0, className = '' }: {
  children: React.ReactNode; delay?: number; className?: string
}) {
  const { ref, visible } = useReveal()
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

// ── Feature data ──────────────────────────────────────────────────────────────
const FEATURES = [
  {
    id: 'ai', icon: Brain, label: 'AI Interviewer',
    title: 'Meet Aria — Your AI Interviewer',
    desc: 'Aria conducts full voice interviews autonomously. She asks smart, role-specific questions, listens to every answer, probes deeper where needed, and never gets tired. Available 24/7.',
    points: [
      'Adapts follow-up questions based on each answer',
      'Role-specific question banks for any job type',
      'Natural conversational tone — not a bot',
      'Handles unlimited candidates simultaneously',
    ],
    visual: 'ai',
  },
  {
    id: 'video', icon: Video, label: 'Video Recording',
    title: 'Every Interview, Captured',
    desc: 'Candidate video is recorded automatically. HR reviews at their own pace with time-stamped, AI-annotated transcripts that are fully searchable.',
    points: [
      'Automatic recording — zero setup required',
      'AI-generated searchable transcript',
      'Jump to any moment with timestamps',
      'Secure cloud storage per interview',
    ],
    visual: 'video',
  },
  {
    id: 'scorecard', icon: BarChart3, label: 'Instant Scorecards',
    title: 'Decision-Ready in Seconds',
    desc: 'The moment an interview ends, a full scorecard is generated with multi-dimension scoring, composite score, and an AI hire/hold/pass recommendation.',
    points: [
      '6-dimension answer scoring per question',
      'Composite score with peer percentile',
      'AI recommendation: Hire / Hold / Pass',
      'Full answer-by-answer breakdown',
    ],
    visual: 'scorecard',
  },
  {
    id: 'bias', icon: ShieldCheck, label: 'Bias-Free Hiring',
    title: 'Fair, Compliant, Explainable',
    desc: 'HireIQ uses structured question sets that are EEOC-safe. Every AI decision includes an explanation you can audit — no black boxes.',
    points: [
      'EEOC-compliant structured question banks',
      'No personal, age, or protected-class questions',
      'Every AI score backed by a reason',
      'Full audit trail for every interview session',
    ],
    visual: 'bias',
  },
  {
    id: 'time', icon: Clock, label: 'Save 80% Time',
    title: 'From 200 Applicants to 5 Interviews',
    desc: 'AI handles resume screening, initial interviews, and shortlisting automatically. Your team only spends time on candidates worth a second look.',
    points: [
      'Automated resume scoring vs. your job description',
      'AI filters to the top 10% of applicants',
      'Parallel interviews — no scheduling bottleneck',
      'Dashboard showing ranked, ready-to-review candidates',
    ],
    visual: 'time',
  },
]

// ── Feature visual mockups ────────────────────────────────────────────────────
function FeatureVisual({ type }: { type: string }) {
  const card = 'rounded-2xl border p-5 space-y-3'
  const cardStyle = { background: '#0a0a13', borderColor: 'rgba(255,255,255,0.07)' }
  const inner = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }

  if (type === 'ai') return (
    <div className={card} style={cardStyle}>
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>ARIA — Live Session</span>
      </div>
      <div className="flex items-center justify-center py-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'rgba(104,85,255,0.12)', border: '1px solid rgba(104,85,255,0.3)' }}>
            <Mic size={26} className="text-brand-400 animate-float" />
          </div>
          <div className="absolute inset-0 rounded-full border border-brand-400/20 scale-[1.3] animate-ping" style={{ animationDuration: '2.2s' }} />
        </div>
      </div>
      <div className="flex items-end gap-0.5 justify-center h-8">
        {[3, 6, 9, 7, 11, 8, 10, 6, 9, 7, 5, 8].map((h, i) => (
          <div key={i} className={`w-1 bg-brand-400 rounded-full voice-wave-bar wave-bar-${(i % 5) + 1}`} style={{ height: `${h * 2.5}px` }} />
        ))}
      </div>
      <div className="rounded-xl p-3" style={inner}>
        <p className="text-xs font-mono mb-1.5" style={{ color: 'rgba(255,255,255,0.3)' }}>ARIA ASKING</p>
        <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.8)' }}>"Walk me through how you've debugged a production incident. What was your process?"</p>
      </div>
    </div>
  )

  if (type === 'video') return (
    <div className={card} style={cardStyle}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>Interview Replay</span>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          <span className="text-xs text-red-400">REC</span>
        </div>
      </div>
      <div className="aspect-video rounded-xl flex items-center justify-center relative overflow-hidden" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Video size={24} style={{ color: 'rgba(255,255,255,0.15)' }} />
        <div className="absolute bottom-3 left-3 right-3 rounded-lg px-3 py-1.5 flex items-center gap-2" style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <div className="h-full bg-brand-400 rounded-full" style={{ width: '42%' }} />
          </div>
          <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.4)' }}>12:47</span>
        </div>
      </div>
      <div className="rounded-xl p-3 space-y-1.5" style={inner}>
        <p className="text-xs font-mono mb-1" style={{ color: 'rgba(255,255,255,0.3)' }}>AI TRANSCRIPT</p>
        {['Candidate: "We used distributed tracing to isolate..."', 'Aria: "What metrics did you monitor during the outage?"', 'Candidate: "P99 latency and error rate on the..."'].map((l, i) => (
          <p key={i} className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.55)' }}>{l}</p>
        ))}
      </div>
    </div>
  )

  if (type === 'scorecard') return (
    <div className={card} style={cardStyle}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>Scorecard — Alex Chen</span>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80' }}>HIRE</span>
      </div>
      <div className="flex items-center justify-center py-2">
        <div className="relative w-24 h-24">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#6855ff" strokeWidth="10" strokeDasharray="251.2" strokeDashoffset="52.75" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-white">79</span>
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>/ 100</span>
          </div>
        </div>
      </div>
      {[['Technical Depth', 82], ['Communication', 76], ['Problem Solving', 84], ['Leadership', 71]].map(([label, pct]) => (
        <div key={label as string} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</span>
            <span className="font-semibold" style={{ color: 'rgba(255,255,255,0.75)' }}>{pct}</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full bg-brand-400 rounded-full" style={{ width: `${pct}%` }} />
          </div>
        </div>
      ))}
    </div>
  )

  if (type === 'bias') return (
    <div className={card} style={cardStyle}>
      <div className="flex items-center gap-2 mb-2">
        <ShieldCheck size={15} className="text-green-400" />
        <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>Compliance Audit</span>
      </div>
      {['EEOC Compliance', 'No personal questions', 'Role-relevant only', 'Explainable decisions', 'Full audit trail'].map(label => (
        <div key={label} className="flex items-center justify-between rounded-xl px-3 py-2.5" style={inner}>
          <span className="text-sm" style={{ color: 'rgba(255,255,255,0.65)' }}>{label}</span>
          <CheckCircle size={14} className="text-green-400" />
        </div>
      ))}
    </div>
  )

  if (type === 'time') return (
    <div className={card} style={cardStyle}>
      <p className="text-xs font-mono mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>Hiring Funnel</p>
      {[
        { label: 'Applications received', count: 247, color: '#6855ff', pct: 100 },
        { label: 'AI resume screened', count: 247, color: '#8578ff', pct: 100 },
        { label: 'AI interviews completed', count: 89, color: '#a29cff', pct: 36 },
        { label: 'Scored ≥ 70 / 100', count: 18, color: '#4ade80', pct: 7.3 },
        { label: 'HR reviewed', count: 5, color: '#facc15', pct: 2 },
      ].map(({ label, count, color, pct }) => (
        <div key={label} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</span>
            <span className="font-semibold" style={{ color }}>{count}</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
          </div>
        </div>
      ))}
    </div>
  )

  return null
}

// ── Main component ────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [activeFeature, setActiveFeature] = useState(0)
  const [heroPhrase, setHeroPhrase] = useState(0)
  const [typedText, setTypedText] = useState('')
  const statsReveal = useReveal()

  const phrases = ['faster hiring.', 'smarter interviews.', 'bias-free decisions.', 'better candidates.']

  // Typewriter cycling
  useEffect(() => {
    const target = phrases[heroPhrase]
    let i = 0
    setTypedText('')
    const typing = setInterval(() => {
      i++
      setTypedText(target.slice(0, i))
      if (i >= target.length) {
        clearInterval(typing)
        setTimeout(() => setHeroPhrase(p => (p + 1) % phrases.length), 2000)
      }
    }, 60)
    return () => clearInterval(typing)
  }, [heroPhrase])

  // Feature auto-advance
  useEffect(() => {
    const t = setInterval(() => setActiveFeature(f => (f + 1) % FEATURES.length), 6000)
    return () => clearInterval(t)
  }, [])

  const c1 = useCounter(12000, statsReveal.visible)
  const c2 = useCounter(80, statsReveal.visible)
  const c3 = useCounter(340, statsReveal.visible)
  const c4 = useCounter(98, statsReveal.visible)

  return (
    <div className="min-h-screen font-body" style={{ background: '#0d0d14', color: 'rgba(255,255,255,0.85)' }}>

      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <nav
        className="fixed top-0 inset-x-0 z-50 border-b backdrop-blur-xl"
        style={{ background: 'rgba(13,13,20,0.85)', borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <div className="container-app h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
              <Zap size={17} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-xl text-white">HireIQ</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-sm font-medium px-4 py-2 rounded-xl transition-colors"
              style={{ color: 'rgba(255,255,255,0.45)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'white')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.45)')}
            >
              Sign in
            </Link>
            <Link to="/register" className="btn-primary text-sm py-2.5">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-36 pb-28 px-4 overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none" style={{ background: 'radial-gradient(ellipse, rgba(104,85,255,0.14) 0%, transparent 70%)' }} />
        <div className="absolute top-48 right-8 w-80 h-80 rounded-full blur-[100px] pointer-events-none" style={{ background: 'rgba(168,85,247,0.07)' }} />
        <div className="absolute top-64 left-8 w-80 h-80 rounded-full blur-[100px] pointer-events-none" style={{ background: 'rgba(104,85,255,0.07)' }} />

        <div className="container-app relative z-10 text-center max-w-5xl mx-auto">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-8 animate-fade-up"
            style={{ background: 'rgba(104,85,255,0.12)', border: '1px solid rgba(104,85,255,0.25)', color: '#a78bfa', animationFillMode: 'both' }}
          >
            <Sparkles size={13} />
            Powered by Groq · Llama 3.3 · Web Speech API
          </div>

          {/* Headline */}
          <h1
            className="font-display text-5xl md:text-7xl font-bold text-white leading-[1.05] mb-6 animate-fade-up animate-delay-100"
            style={{ animationFillMode: 'both' }}
          >
            AI interviews for
            <br />
            <span style={{ background: 'linear-gradient(135deg, #6855ff 0%, #a78bfa 60%, #8578ff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {typedText}
            </span>
            <span className="text-brand-400 animate-pulse">|</span>
          </h1>

          <p
            className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up animate-delay-200"
            style={{ animationFillMode: 'both', color: 'rgba(255,255,255,0.45)' }}
          >
            HireIQ lets any team run fully automated AI voice interviews — screening hundreds of candidates simultaneously, generating instant scorecards, and surfacing your top hires without a single scheduling call.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-up animate-delay-300" style={{ animationFillMode: 'both' }}>
            <Link to="/register/hr" className="btn-primary text-base px-7 py-3.5">
              I'm Hiring <ArrowRight size={18} />
            </Link>
            <Link
              to="/register/candidate"
              className="text-base px-7 py-3.5 rounded-xl font-semibold flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.85)' }}
            >
              I'm a Candidate <ArrowRight size={18} />
            </Link>
          </div>

          <p className="text-xs mt-5 animate-fade-up animate-delay-400" style={{ animationFillMode: 'both', color: 'rgba(255,255,255,0.2)' }}>
            No credit card · Free to start · Setup in 5 minutes
          </p>
        </div>

        {/* Hero mockup */}
        <div className="container-app mt-20 max-w-4xl mx-auto animate-fade-up animate-delay-500" style={{ animationFillMode: 'both' }}>
          <div
            className="rounded-3xl p-px"
            style={{ background: 'linear-gradient(135deg, rgba(104,85,255,0.35), rgba(168,85,247,0.1), rgba(104,85,255,0.05))' }}
          >
            <div className="rounded-[23px] p-6" style={{ background: '#0a0a13' }}>
              {/* Window chrome */}
              <div className="flex items-center gap-3 mb-5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ background: 'rgba(255,79,79,0.6)' }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: 'rgba(255,188,0,0.6)' }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: 'rgba(0,202,68,0.6)' }} />
                </div>
                <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.2)' }}>hireiq.app — AI Interview Room</span>
              </div>

              <div className="grid md:grid-cols-5 gap-4">
                {/* Aria panel */}
                <div className="md:col-span-2 rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>ARIA (AI)</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-xs text-green-400">Active</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center py-4">
                    <div className="relative flex items-center justify-center mb-4">
                      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(104,85,255,0.12)', border: '1px solid rgba(104,85,255,0.3)' }}>
                        <Mic size={22} className="text-brand-400 animate-float" />
                      </div>
                      <div className="absolute inset-0 rounded-full border border-brand-400/20 scale-[1.35] animate-ping" style={{ animationDuration: '2.5s' }} />
                    </div>
                    <div className="flex items-end gap-0.5 h-8">
                      {[3, 5, 8, 6, 10, 7, 9, 5, 8, 6].map((h, i) => (
                        <div key={i} className={`w-1 rounded-full bg-brand-400 voice-wave-bar wave-bar-${(i % 5) + 1}`} style={{ height: `${h * 2.8}px` }} />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right panels */}
                <div className="md:col-span-3 space-y-3">
                  <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <span className="text-xs font-mono block mb-2" style={{ color: 'rgba(255,255,255,0.25)' }}>CANDIDATE</span>
                    <div className="aspect-video rounded-xl flex items-center justify-center" style={{ background: '#111118' }}>
                      <Video size={22} style={{ color: 'rgba(255,255,255,0.12)' }} />
                    </div>
                  </div>
                  <div className="rounded-2xl p-4" style={{ background: 'rgba(104,85,255,0.07)', border: '1px solid rgba(104,85,255,0.15)' }}>
                    <p className="text-xs font-mono mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>ARIA ASKING</p>
                    <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.8)' }}>
                      "Tell me about a time you had to make a technical decision under pressure. What was your approach?"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── What is HireIQ ─────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="container-app max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <div
                className="inline-block px-4 py-1 rounded-full text-xs font-semibold mb-5 tracking-widest uppercase"
                style={{ background: 'rgba(104,85,255,0.1)', border: '1px solid rgba(104,85,255,0.2)', color: '#a78bfa' }}
              >
                What is HireIQ
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-5">
                The hiring platform that works<br />while you sleep
              </h2>
              <p className="text-lg max-w-2xl mx-auto leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
                HireIQ is an AI-native recruitment platform. Post a job, and our AI interviewer Aria automatically
                screens applicants, conducts full voice interviews, and delivers ranked scorecards — all before
                you pour your morning coffee.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { icon: Brain, title: 'Built for Speed', desc: 'Go from job post to shortlist in hours, not weeks. AI handles every repetitive step of early-stage hiring so you don\'t have to.' },
              { icon: Users, title: 'For HR & Candidates', desc: 'HR teams get a streamlined pipeline. Candidates get a fair, flexible interview on their own schedule — no awkward scheduling calls.' },
              { icon: Award, title: 'Decisions You Can Trust', desc: 'Every score is backed by a full transcript, video recording, and an explainable AI reasoning chain you can audit anytime.' },
            ].map(({ icon: Icon, title, desc }, i) => (
              <Reveal key={title} delay={i * 100}>
                <div
                  className="rounded-2xl p-6 h-full transition-all duration-300 hover:-translate-y-1"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(104,85,255,0.12)', border: '1px solid rgba(104,85,255,0.2)' }}>
                    <Icon size={22} className="text-brand-400" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">{title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────────────── */}
      <section className="py-12 px-4">
        <div className="container-app max-w-4xl mx-auto">
          <div
            ref={statsReveal.ref}
            className="rounded-3xl p-8 md:p-12 grid grid-cols-2 md:grid-cols-4 gap-8"
            style={{ background: 'linear-gradient(135deg, rgba(104,85,255,0.08) 0%, rgba(168,85,247,0.04) 100%)', border: '1px solid rgba(104,85,255,0.12)' }}
          >
            {[
              { val: c1, suffix: '+', label: 'Interviews Run', color: '#a78bfa' },
              { val: c2, suffix: '%', label: 'Less Screening Time', color: '#4ade80' },
              { val: c3, suffix: '+', label: 'Companies', color: '#60a5fa' },
              { val: c4, suffix: '%', label: 'Candidate Satisfaction', color: '#f472b6' },
            ].map(({ val, suffix, label, color }) => (
              <div key={label} className="text-center">
                <div className="font-display text-4xl md:text-5xl font-bold mb-1" style={{ color }}>
                  {val.toLocaleString()}{suffix}
                </div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="container-app max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <div
                className="inline-block px-4 py-1 rounded-full text-xs font-semibold mb-5 tracking-widest uppercase"
                style={{ background: 'rgba(104,85,255,0.1)', border: '1px solid rgba(104,85,255,0.2)', color: '#a78bfa' }}
              >
                Features
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-white">
                Everything in one platform
              </h2>
            </div>
          </Reveal>

          <div className="grid lg:grid-cols-5 gap-6 items-start">
            {/* Tab list */}
            <div className="lg:col-span-2 space-y-1.5">
              {FEATURES.map(({ id, icon: Icon, label, title }, i) => (
                <button
                  key={id}
                  onClick={() => setActiveFeature(i)}
                  className="w-full text-left rounded-xl px-4 py-3.5 transition-all duration-300 flex items-center gap-3"
                  style={{
                    background: activeFeature === i ? 'rgba(104,85,255,0.14)' : 'rgba(255,255,255,0.03)',
                    border: activeFeature === i ? '1px solid rgba(104,85,255,0.35)' : '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300"
                    style={{ background: activeFeature === i ? 'rgba(104,85,255,0.2)' : 'rgba(255,255,255,0.05)' }}
                  >
                    <Icon size={16} style={{ color: activeFeature === i ? '#a78bfa' : 'rgba(255,255,255,0.3)' }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm transition-colors" style={{ color: activeFeature === i ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.4)' }}>
                      {label}
                    </p>
                    {activeFeature === i && (
                      <p className="text-xs mt-0.5 truncate" style={{ color: 'rgba(255,255,255,0.3)' }}>{title}</p>
                    )}
                  </div>
                  {activeFeature === i && (
                    <div className="w-1 h-7 rounded-full bg-brand-400 shrink-0" />
                  )}
                </button>
              ))}

              {/* Progress dots */}
              <div className="flex gap-1.5 pt-2 pl-1">
                {FEATURES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveFeature(i)}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: activeFeature === i ? '20px' : '6px',
                      height: '6px',
                      background: activeFeature === i ? '#6855ff' : 'rgba(255,255,255,0.15)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Feature content */}
            <div className="lg:col-span-3">
              <div key={activeFeature} className="animate-fade-up" style={{ animationDuration: '0.35s' }}>
                <h3 className="font-display text-2xl font-bold text-white mb-3">{FEATURES[activeFeature].title}</h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.45)' }}>
                  {FEATURES[activeFeature].desc}
                </p>
                <div className="space-y-2.5 mb-6">
                  {FEATURES[activeFeature].points.map(p => (
                    <div key={p} className="flex items-start gap-2.5">
                      <CheckCircle size={14} className="text-brand-400 mt-0.5 shrink-0" />
                      <span className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>{p}</span>
                    </div>
                  ))}
                </div>
                <FeatureVisual type={FEATURES[activeFeature].visual} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="container-app max-w-5xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <div
                className="inline-block px-4 py-1 rounded-full text-xs font-semibold mb-5 tracking-widest uppercase"
                style={{ background: 'rgba(104,85,255,0.1)', border: '1px solid rgba(104,85,255,0.2)', color: '#a78bfa' }}
              >
                How it works
              </div>
              <h2 className="font-display text-4xl font-bold text-white">Simple from day one</h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-12">
            {[
              {
                role: 'For HR Teams', accent: '#6855ff',
                steps: [
                  { n: '01', t: 'Post a job', d: 'Create a listing with required skills, experience, and AI interview settings in minutes.' },
                  { n: '02', t: 'AI screens resumes', d: 'Every application is automatically scored against your job description by Groq AI.' },
                  { n: '03', t: 'Aria runs interviews', d: '24/7 voice interviews — no scheduling, no coordination overhead.' },
                  { n: '04', t: 'Review top candidates', d: 'Ranked scorecards, full transcripts, and video ready when you log in.' },
                ],
                cta: { to: '/register/hr', label: 'Start Hiring Free' },
              },
              {
                role: 'For Candidates', accent: 'rgba(255,255,255,0.25)',
                steps: [
                  { n: '01', t: 'Create your profile', d: 'Add skills, experience, and upload your resume. Takes about 2 minutes.' },
                  { n: '02', t: 'Apply to jobs', d: 'Browse positions that match your background and apply with one click.' },
                  { n: '03', t: 'Complete AI interview', d: 'Talk to Aria on your own schedule — no awkward calendar coordination.' },
                  { n: '04', t: 'Track your status', d: 'Real-time updates and interview feedback right in your dashboard.' },
                ],
                cta: { to: '/register/candidate', label: 'Create Free Account' },
              },
            ].map(({ role, accent, steps, cta }, gi) => (
              <Reveal key={role} delay={gi * 150}>
                <div>
                  <h3 className="font-display text-xl font-bold text-white mb-8 flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: accent }} />
                    {role}
                  </h3>
                  <div className="space-y-0">
                    {steps.map(({ n, t, d }, si) => (
                      <div key={n} className="flex gap-4">
                        <div className="shrink-0 flex flex-col items-center">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white"
                            style={{
                              background: si === 0 ? accent : 'rgba(255,255,255,0.07)',
                              border: `1px solid ${si === 0 ? accent : 'rgba(255,255,255,0.07)'}`,
                            }}
                          >
                            {n}
                          </div>
                          {si < steps.length - 1 && (
                            <div className="w-px flex-1 my-1.5" style={{ background: 'rgba(255,255,255,0.07)', minHeight: '24px' }} />
                          )}
                        </div>
                        <div className="pb-5 pt-1">
                          <p className="font-semibold text-white text-sm mb-0.5">{t}</p>
                          <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.35)' }}>{d}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link to={cta.to} className="btn-primary mt-4 inline-flex">
                    {cta.label} <ArrowRight size={16} />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────────── */}
      <section className="py-28 px-4 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(104,85,255,0.14) 0%, transparent 70%)' }}
        />
        <Reveal>
          <div className="container-app max-w-2xl mx-auto text-center relative z-10">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-6"
              style={{ background: 'rgba(104,85,255,0.12)', border: '1px solid rgba(104,85,255,0.25)', color: '#a78bfa' }}
            >
              <Zap size={13} /> Free forever for small teams
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-5 leading-tight">
              Start interviewing<br />smarter today
            </h2>
            <p className="text-lg mb-10" style={{ color: 'rgba(255,255,255,0.35)' }}>
              No credit card. No setup fee. Just better hiring.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/register/hr" className="btn-primary text-base px-8 py-4">
                I'm Hiring <ArrowRight size={18} />
              </Link>
              <Link
                to="/register/candidate"
                className="text-base px-8 py-4 rounded-xl font-semibold flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.85)' }}
              >
                I'm a Candidate
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="py-8 px-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="container-app flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
              <Zap size={13} className="text-white" />
            </div>
            <span className="font-display font-bold text-white">HireIQ</span>
          </div>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.18)' }}>
            Built with React · Spring Boot · MySQL · Groq AI · Web Speech API
          </p>
          <div className="flex items-center gap-4 text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
            <Link to="/login" className="hover:text-white transition-colors">Sign in</Link>
            <Link to="/register" className="hover:text-white transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

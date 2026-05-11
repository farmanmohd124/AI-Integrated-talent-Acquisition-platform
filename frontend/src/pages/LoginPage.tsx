import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Loader2, Zap, ArrowRight, Briefcase, Users, Brain, CheckCircle2, UserCircle2, X } from 'lucide-react'
import { authApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'

function ProfileSetupModal({ role, onNow, onLater }: { role: string; onNow: () => void; onLater: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#13131f] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
            <UserCircle2 size={24} className="text-brand-400" />
          </div>
          <div>
            <h3 className="font-display font-bold text-white text-lg">Complete your profile</h3>
            <p className="text-white/40 text-sm">A few details to get you started</p>
          </div>
        </div>

        <p className="text-white/60 text-sm mb-2 leading-relaxed">
          Your profile isn't set up yet. You'll need it to:
        </p>
        <ul className="text-white/50 text-sm space-y-1 mb-6 pl-4 list-disc">
          {role === 'CANDIDATE' ? (
            <>
              <li>Apply to jobs</li>
              <li>Take AI-powered interviews</li>
            </>
          ) : (
            <>
              <li>Post job listings</li>
              <li>Review candidate applications</li>
            </>
          )}
        </ul>

        <div className="flex gap-3">
          <button onClick={onNow} className="flex-1 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            Set up now
          </button>
          <button onClick={onLater} className="flex-1 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white font-medium py-3 rounded-xl transition-colors text-sm border border-white/10">
            Skip for now
          </button>
        </div>
      </div>
    </div>
  )
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// ===== Shared =====

function GoogleBtn({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => { window.location.href = `${API_URL}/oauth2/authorization/google` }}
      className="auth-google-btn">
      <svg width="18" height="18" viewBox="0 0 48 48" className="shrink-0">
        <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-7.6 20-21 0-1.3-.2-2.7-.5-4z"/>
        <path fill="#34A853" d="M6.3 14.7l7 5.1C15 16.1 19.1 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3c-7.7 0-14.4 4.4-17.7 11.7z"/>
        <path fill="#FBBC05" d="M24 45c5.9 0 10.9-2 14.5-5.4l-6.7-5.5C29.9 35.9 27.1 37 24 37c-6.1 0-10.7-3.1-11.8-7.5l-7 5.4C8 41.1 15.4 45 24 45z"/>
        <path fill="#EA4335" d="M44.5 20H24v8.5h11.8c-.6 2.6-2.2 4.8-4.5 6.2l6.7 5.5C42 36.5 45 31 45 24c0-1.3-.2-2.7-.5-4z"/>
      </svg>
      {label}
    </button>
  )
}

function AuthLeft({ mode }: { mode: 'login' | 'register' }) {
  return (
    <div className="auth-left">
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-16">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
            <Zap size={20} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-xl text-white">HireIQ</span>
        </div>

        <div className="mb-12">
          <h2 className="font-display font-bold text-4xl text-white leading-tight mb-4">
            {mode === 'login' ? 'Welcome back to the future of hiring' : 'Start your journey with AI-powered hiring'}
          </h2>
          <p className="text-white/50 text-base leading-relaxed">
            {mode === 'login'
              ? 'Sign in to continue where you left off.'
              : 'Join thousands of candidates and companies using HireIQ.'}
          </p>
        </div>

        <div className="space-y-5">
          {[
            { icon: Brain, label: 'AI-powered interviews', desc: 'Meet Aria, your intelligent interviewer' },
            { icon: Briefcase, label: 'Smart job matching', desc: 'Get matched to roles that fit you' },
            { icon: Users, label: 'Real-time scorecards', desc: 'Instant feedback for candidates & HR' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-white/8 flex items-center justify-center shrink-0 border border-white/10">
                <Icon size={16} className="text-brand-400" />
              </div>
              <div>
                <p className="text-white/90 text-sm font-semibold">{label}</p>
                <p className="text-white/40 text-xs mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="relative z-10 text-white/25 text-xs">© 2026 HireIQ. All rights reserved.</p>
    </div>
  )
}

// ===== LOGIN PAGE =====

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password required'),
})

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [profileModal, setProfileModal] = useState<{ role: string; dest: string } | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: any) => {
    try {
      const res = await authApi.login(data)
      const d = res.data.data
      login({ token: d.token, role: d.role, userId: d.userId, fullName: d.fullName, email: d.email, company: d.company, emailVerified: d.emailVerified, profileComplete: d.profileComplete })
      toast.success(`Welcome back, ${d.fullName}!`)
      if (!d.profileComplete) {
        setProfileModal({ role: d.role, dest: d.role === 'HR' ? '/hr' : '/candidate' })
        return
      }
      navigate(d.role === 'HR' ? '/hr' : '/candidate')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="auth-page">
      {profileModal && (
        <ProfileSetupModal
          role={profileModal.role}
          onNow={() => navigate('/profile-setup')}
          onLater={() => navigate(profileModal.dest)}
        />
      )}
      <AuthLeft mode="login" />
      <div className="auth-right">
        <div className="auth-card">
          <div className="mb-8 lg:hidden flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center">
              <Zap size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-lg text-white">HireIQ</span>
          </div>

          <h1 className="auth-title">Sign in</h1>
          <p className="auth-subtitle">Welcome back — let's get you in.</p>

          <div className="auth-card-inner">
            <GoogleBtn label="Continue with Google" />
            <div className="auth-divider">
              <div className="auth-divider-line" />
              <span className="auth-divider-text">or</span>
              <div className="auth-divider-line" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="auth-label">Email</label>
                <input {...register('email')} type="email" placeholder="you@example.com" className="auth-input" />
                {errors.email && <p className="auth-error">{errors.email.message as string}</p>}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="auth-label !mb-0">Password</label>
                  <Link to="/forgot-password" className="text-xs text-brand-400 hover:text-brand-300">Forgot password?</Link>
                </div>
                <div className="relative">
                  <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className="auth-input pr-11" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="auth-error">{errors.password.message as string}</p>}
              </div>
              <button type="submit" disabled={isSubmitting} className="auth-btn mt-2">
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <><span>Sign In</span><ArrowRight size={16} /></>}
              </button>
            </form>
          </div>

          <p className="text-center text-sm mt-6" style={{ color: 'rgba(255,255,255,0.35)' }}>
            No account?{' '}
            <Link to="/register" className="auth-link">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

// ===== REGISTER PAGE =====

const schema = z.object({
  fullName: z.string().min(2, 'Name required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Min 8 characters'),
})

interface RegisterPageProps { role?: 'candidate' | 'hr' }

export function RegisterPage({ role: initialRole }: RegisterPageProps) {
  const [role, setRole] = useState<'candidate' | 'hr'>(initialRole || 'candidate')
  const [showPass, setShowPass] = useState(false)
  const [sent, setSent] = useState(false)
  const [sentEmail, setSentEmail] = useState('')
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data: any) => {
    try {
      const res = role === 'candidate' ? await authApi.registerCandidate(data) : await authApi.registerHr(data)
      setSentEmail(res.data.data.email)
      setSent(true)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed')
    }
  }

  const switchRole = (r: 'candidate' | 'hr') => { setRole(r); reset() }

  if (sent) return (
    <div className="auth-page">
      <AuthLeft mode="register" />
      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-inner text-center py-6">
            <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center mx-auto mb-5 border border-green-500/20">
              <CheckCircle2 size={28} className="text-green-400" />
            </div>
            <h2 className="auth-title text-center mb-2">Check your email</h2>
            <p className="text-sm mb-1" style={{ color: 'rgba(255,255,255,0.5)' }}>We sent a verification link to</p>
            <p className="font-semibold mb-6 text-brand-400 text-sm">{sentEmail}</p>
            <p className="text-xs mb-6" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Click the link in your email to activate your account. It expires in 24 hours.
            </p>
            <button onClick={() => authApi.forgotPassword(sentEmail).then(() => toast.success('Resent!'))}
              className="text-xs auth-link">Didn't get it? Resend</button>
          </div>
          <p className="text-center text-sm mt-6" style={{ color: 'rgba(255,255,255,0.35)' }}>
            <Link to="/login" className="auth-link">Back to sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="auth-page">
      <AuthLeft mode="register" />
      <div className="auth-right">
        <div className="auth-card">
          <div className="mb-8 lg:hidden flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center">
              <Zap size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-lg text-white">HireIQ</span>
          </div>

          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Free forever. No credit card needed.</p>

          <div className="auth-card-inner">
            <div className="auth-role-toggle">
              <button type="button" onClick={() => switchRole('candidate')} className={`auth-role-btn ${role === 'candidate' ? 'active' : ''}`}>
                Candidate
              </button>
              <button type="button" onClick={() => switchRole('hr')} className={`auth-role-btn ${role === 'hr' ? 'active' : ''}`}>
                Hiring (HR)
              </button>
            </div>

            {role === 'candidate' && <><GoogleBtn label="Sign up with Google" /><div className="auth-divider"><div className="auth-divider-line" /><span className="auth-divider-text">or</span><div className="auth-divider-line" /></div></>}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="auth-label">Full Name</label>
                <input {...register('fullName')} type="text" placeholder="Your full name" className="auth-input" />
                {errors.fullName && <p className="auth-error">{errors.fullName.message as string}</p>}
              </div>
              <div>
                <label className="auth-label">Email</label>
                <input {...register('email')} type="email" placeholder="you@example.com" className="auth-input" />
                {errors.email && <p className="auth-error">{errors.email.message as string}</p>}
              </div>
              <div>
                <label className="auth-label">Password</label>
                <div className="relative">
                  <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="Min 8 characters" className="auth-input pr-11" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="auth-error">{errors.password.message as string}</p>}
              </div>
              <button type="submit" disabled={isSubmitting} className="auth-btn mt-1">
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <><span>Create Account</span><ArrowRight size={16} /></>}
              </button>
            </form>
          </div>

          <p className="text-center text-sm mt-6" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Already have an account?{' '}
            <Link to="/login" className="auth-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

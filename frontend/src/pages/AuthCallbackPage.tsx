import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'

export default function AuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const token = searchParams.get('token')
    const refreshToken = searchParams.get('refreshToken')
    const role = searchParams.get('role')
    const userId = searchParams.get('userId')
    const fullName = searchParams.get('fullName')
    const email = searchParams.get('email')
    const company = searchParams.get('company')
    const profileComplete = searchParams.get('profileComplete') === 'true'
    const newUser = searchParams.get('newUser') === 'true'
    const error = searchParams.get('error')

    if (error) { toast.error('Google sign-in failed. Please try again.'); navigate('/login'); return }
    if (!token || !role || !userId || !fullName || !email) { toast.error('Authentication failed.'); navigate('/login'); return }

    // Flag new Google users so ProfileSetupPage can show role selection
    if (newUser) sessionStorage.setItem('hireiq_new_google_user', 'true')

    login({
      token,
      refreshToken: refreshToken || undefined,
      role: role as 'CANDIDATE' | 'HR' | 'ADMIN',
      userId: Number(userId),
      fullName,
      email,
      company: company || undefined,
      emailVerified: true,
      profileComplete,
    })

    toast.success(`Welcome, ${fullName}!`)
    navigate(profileComplete ? (role === 'HR' ? '/hr' : '/candidate') : '/profile-setup')
  }, [])

  return (
    <div className="auth-page items-center justify-center">
      <div className="text-center">
        <div className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
            <Zap size={20} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-2xl text-white">HireIQ</span>
        </div>
        <Loader2 size={32} className="animate-spin text-brand-400 mx-auto mb-3" />
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Signing you in…</p>
      </div>
    </div>
  )
}

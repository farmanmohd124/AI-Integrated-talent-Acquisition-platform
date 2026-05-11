import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, CheckCircle2, XCircle, Zap, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { authApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'

export default function EmailVerificationPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const { login } = useAuth()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [resendEmail, setResendEmail] = useState('')
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)

  useEffect(() => {
    if (!token) { setStatus('error'); setErrorMsg('No verification token found.'); return }
    authApi.verifyEmail(token)
      .then(res => {
        const d = res.data.data
        login({ token: d.token, refreshToken: d.refreshToken, role: d.role, userId: d.userId, fullName: d.fullName, email: d.email, company: d.company, emailVerified: true, profileComplete: d.profileComplete })
        setStatus('success')
        toast.success(`Email verified! Welcome, ${d.fullName}!`)
        setTimeout(() => navigate('/profile-setup'), 2000)
      })
      .catch(err => {
        setStatus('error')
        setErrorMsg(err.response?.data?.message || 'Verification failed. The link may have expired.')
      })
  }, [token])

  const handleResend = async () => {
    if (!resendEmail) { toast.error('Enter your email first'); return }
    setResending(true)
    try {
      await authApi.resendVerification(resendEmail)
      setResent(true)
      toast.success('New verification link sent!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to resend. Try again.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="auth-page items-center justify-center">
      <div className="w-full max-w-md px-6">
        <div className="flex items-center gap-2.5 justify-center mb-10">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
            <Zap size={20} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-2xl text-white">HireIQ</span>
        </div>

        <div className="auth-card-inner text-center py-10">
          {status === 'loading' && (
            <>
              <Loader2 size={40} className="animate-spin text-brand-400 mx-auto mb-4" />
              <p className="auth-title mb-2">Verifying your email…</p>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Just a moment</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/20 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={30} className="text-green-400" />
              </div>
              <p className="auth-title mb-2">Email verified!</p>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Taking you to profile setup…</p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-500/15 border border-red-500/20 flex items-center justify-center mx-auto mb-5">
                <XCircle size={30} className="text-red-400" />
              </div>
              <p className="auth-title mb-2">Verification failed</p>
              <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.4)' }}>{errorMsg}</p>

              {resent ? (
                <div className="rounded-xl p-4 mb-4" style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}>
                  <p className="text-sm text-green-400">New link sent! Check your inbox.</p>
                </div>
              ) : (
                <div className="text-left space-y-3 mb-4">
                  <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    Enter your email to get a new link
                  </p>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.3)' }} />
                    <input
                      type="email"
                      value={resendEmail}
                      onChange={e => setResendEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="auth-input pl-9"
                    />
                  </div>
                  <button onClick={handleResend} disabled={resending} className="auth-btn">
                    {resending ? <Loader2 size={15} className="animate-spin" /> : 'Resend verification email'}
                  </button>
                </div>
              )}

              <Link to="/login" className="auth-link text-sm">Back to sign in</Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

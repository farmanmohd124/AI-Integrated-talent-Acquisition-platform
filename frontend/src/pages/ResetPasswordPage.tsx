import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Zap, Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { authApi } from '@/services/api'

const schema = z.object({
  newPassword: z.string().min(8, 'At least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] })

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  if (!token) return (
    <div className="auth-page items-center justify-center">
      <div className="auth-card-inner text-center p-10 max-w-sm mx-auto">
        <p className="text-sm mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Invalid reset link.</p>
        <Link to="/forgot-password" className="auth-link text-sm">Request a new one</Link>
      </div>
    </div>
  )

  const onSubmit = async (data: any) => {
    try {
      await authApi.resetPassword(token, data.newPassword)
      toast.success('Password reset! Please sign in.')
      navigate('/login')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Reset failed. The link may have expired.')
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

        <h1 className="auth-title text-center mb-1">Set new password</h1>
        <p className="auth-subtitle text-center mb-6">Choose a strong password for your account</p>

        <div className="auth-card-inner">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="auth-label">New Password</label>
              <div className="relative">
                <input {...register('newPassword')} type={showPass ? 'text' : 'password'} placeholder="Min 8 characters" className="auth-input pr-11" autoFocus />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.newPassword && <p className="auth-error">{errors.newPassword.message as string}</p>}
            </div>
            <div>
              <label className="auth-label">Confirm Password</label>
              <input {...register('confirmPassword')} type={showPass ? 'text' : 'password'} placeholder="Repeat password" className="auth-input" />
              {errors.confirmPassword && <p className="auth-error">{errors.confirmPassword.message as string}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="auth-btn">
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <><span>Reset Password</span><ArrowRight size={16} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

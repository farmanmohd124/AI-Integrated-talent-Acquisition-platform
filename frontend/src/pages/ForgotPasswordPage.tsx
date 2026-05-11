import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Zap, Loader2, ArrowLeft, Mail, ArrowRight } from 'lucide-react'
import { authApi } from '@/services/api'

const schema = z.object({ email: z.string().email('Enter a valid email') })

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [sentEmail, setSentEmail] = useState('')

  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data: any) => {
    try {
      await authApi.forgotPassword(data.email)
      setSentEmail(data.email)
      setSent(true)
    } catch {
      toast.error('Something went wrong. Please try again.')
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

        {sent ? (
          <>
            <div className="auth-card-inner text-center py-8">
              <div className="w-14 h-14 rounded-full bg-brand-500/15 border border-brand-500/25 flex items-center justify-center mx-auto mb-5">
                <Mail size={24} className="text-brand-400" />
              </div>
              <h2 className="auth-title text-center mb-2">Check your inbox</h2>
              <p className="text-sm mb-1" style={{ color: 'rgba(255,255,255,0.45)' }}>We sent a reset link to</p>
              <p className="font-semibold text-brand-400 text-sm mb-5">{sentEmail}</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>The link expires in 1 hour.</p>
            </div>
            <p className="text-center text-sm mt-6">
              <Link to="/login" className="auth-link inline-flex items-center gap-1.5">
                <ArrowLeft size={14} /> Back to sign in
              </Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="auth-title text-center mb-1">Forgot password?</h1>
            <p className="auth-subtitle text-center mb-6">We'll send you a reset link</p>
            <div className="auth-card-inner">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="auth-label">Email address</label>
                  <input {...register('email')} type="email" placeholder="you@example.com" className="auth-input" autoFocus />
                  {errors.email && <p className="auth-error">{errors.email.message as string}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="auth-btn">
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <><span>Send reset link</span><ArrowRight size={16} /></>}
                </button>
              </form>
            </div>
            <p className="text-center text-sm mt-6">
              <Link to="/login" className="auth-link inline-flex items-center gap-1.5">
                <ArrowLeft size={14} /> Back to sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}

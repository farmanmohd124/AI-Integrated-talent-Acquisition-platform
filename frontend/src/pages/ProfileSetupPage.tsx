import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Loader2, Zap, ArrowRight, Sparkles, User, Briefcase } from 'lucide-react'
import { authApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'

const candidateSchema = z.object({
  currentTitle: z.string().min(2, 'Required'),
  yearsOfExperience: z.coerce.number().min(0).max(50),
  skills: z.string().min(2, 'Add at least one skill'),
  education: z.string().min(2, 'Required'),
  location: z.string().min(2, 'Required'),
  phone: z.string().optional(),
  linkedinUrl: z.string().optional(),
})

const hrSchema = z.object({
  company: z.string().min(2, 'Required'),
  designation: z.string().min(2, 'Required'),
  industry: z.string().min(2, 'Required'),
  companySize: z.string().min(1, 'Required'),
  location: z.string().min(2, 'Required'),
  phone: z.string().optional(),
})

const COMPANY_SIZES = ['1–10', '11–50', '51–200', '201–1000', '1000+']
const INDUSTRIES = ['Technology', 'Finance', 'Healthcare', 'Education', 'E-commerce', 'Manufacturing', 'Consulting', 'Media', 'Other']

export default function ProfileSetupPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  // New Google users need to pick a role before filling the form
  const isNewGoogleUser = sessionStorage.getItem('hireiq_new_google_user') === 'true'
  const [selectedRole, setSelectedRole] = useState<'CANDIDATE' | 'HR' | null>(
    isNewGoogleUser ? null : (user?.role ?? null)
  )

  // Effective role: what the form should render based on
  const effectiveRole = isNewGoogleUser ? selectedRole : user?.role

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(effectiveRole === 'HR' ? hrSchema : candidateSchema),
  })

  const onSubmit = async (data: any) => {
    try {
      const payload: any = { ...data }
      if (isNewGoogleUser && selectedRole) payload.role = selectedRole
      const res = await authApi.completeProfile(payload)
      const d = res.data.data
      // Full login update since role/token may have changed
      if (user) {
        login({ ...user, token: d.token, refreshToken: d.refreshToken, role: d.role, profileComplete: true, company: d.company })
      }
      sessionStorage.removeItem('hireiq_new_google_user')
      toast.success('Profile saved! Welcome to HireIQ.')
      navigate(d.role === 'HR' ? '/hr' : '/candidate')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save profile')
    }
  }

  // Google new user: show role picker first
  if (isNewGoogleUser && selectedRole === null) {
    return (
      <div className="auth-page items-center justify-center">
        <div className="w-full max-w-md px-6 py-10 text-center">
          <div className="flex items-center gap-2.5 justify-center mb-8">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
              <Zap size={20} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-2xl text-white">HireIQ</span>
          </div>
          <h1 className="font-display font-bold text-3xl text-white mb-2">
            Hi {user?.fullName?.split(' ')[0]}, how will you use HireIQ?
          </h1>
          <p className="text-sm mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Pick your role — you can always update your profile later.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedRole('CANDIDATE')}
              className="rounded-2xl p-6 text-left transition-all duration-200 hover:-translate-y-1"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ background: 'rgba(104,85,255,0.15)', border: '1px solid rgba(104,85,255,0.2)' }}>
                <User size={22} className="text-brand-400" />
              </div>
              <p className="font-display font-bold text-white mb-1">I'm a Candidate</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Looking for jobs and AI interviews</p>
            </button>
            <button
              onClick={() => setSelectedRole('HR')}
              className="rounded-2xl p-6 text-left transition-all duration-200 hover:-translate-y-1"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ background: 'rgba(104,85,255,0.15)', border: '1px solid rgba(104,85,255,0.2)' }}>
                <Briefcase size={22} className="text-brand-400" />
              </div>
              <p className="font-display font-bold text-white mb-1">I'm Hiring</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Posting jobs and running AI interviews</p>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page items-center justify-center">
      <div className="w-full max-w-xl px-6 py-10">
        <div className="text-center mb-10">
          <div className="flex items-center gap-2.5 justify-center mb-6">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
              <Zap size={20} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-2xl text-white">HireIQ</span>
          </div>
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-4"
            style={{ background: 'rgba(104,85,255,0.15)', border: '1px solid rgba(104,85,255,0.25)', color: '#a78bfa' }}
          >
            <Sparkles size={12} />
            {effectiveRole === 'HR' ? 'HR Setup' : 'Candidate Setup'}
          </div>
          <h1 className="font-display font-bold text-3xl text-white mb-2">
            Hi {user?.fullName?.split(' ')[0]}, let's set up your profile
          </h1>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
            {effectiveRole === 'HR' ? 'Tell us about your company to start hiring.' : 'Help us match you to the right opportunities.'}
          </p>
        </div>

        <div className="auth-card-inner">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {effectiveRole !== 'HR' ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="auth-label">Current / Desired Job Title</label>
                  <input {...register('currentTitle')} placeholder="e.g. Frontend Developer" className="auth-input" />
                  {errors.currentTitle && <p className="auth-error">{errors.currentTitle.message as string}</p>}
                </div>
                <div>
                  <label className="auth-label">Years of Experience</label>
                  <input {...register('yearsOfExperience')} type="number" min="0" max="50" placeholder="0" className="auth-input" />
                  {errors.yearsOfExperience && <p className="auth-error">{errors.yearsOfExperience.message as string}</p>}
                </div>
                <div>
                  <label className="auth-label">Location</label>
                  <input {...register('location')} placeholder="City, Country" className="auth-input" />
                  {errors.location && <p className="auth-error">{errors.location.message as string}</p>}
                </div>
                <div className="col-span-2">
                  <label className="auth-label">Skills <span style={{ color: 'rgba(255,255,255,0.3)' }}>(comma separated)</span></label>
                  <input {...register('skills')} placeholder="React, TypeScript, Node.js…" className="auth-input" />
                  {errors.skills && <p className="auth-error">{errors.skills.message as string}</p>}
                </div>
                <div className="col-span-2">
                  <label className="auth-label">Education</label>
                  <input {...register('education')} placeholder="e.g. B.Tech Computer Science" className="auth-input" />
                  {errors.education && <p className="auth-error">{errors.education.message as string}</p>}
                </div>
                <div>
                  <label className="auth-label">Phone <span style={{ color: 'rgba(255,255,255,0.3)' }}>(optional)</span></label>
                  <input {...register('phone')} placeholder="+91 XXXXX XXXXX" className="auth-input" />
                </div>
                <div>
                  <label className="auth-label">LinkedIn <span style={{ color: 'rgba(255,255,255,0.3)' }}>(optional)</span></label>
                  <input {...register('linkedinUrl')} placeholder="linkedin.com/in/yourname" className="auth-input" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="auth-label">Company Name</label>
                  <input {...register('company')} placeholder="e.g. Acme Corp" className="auth-input" />
                  {errors.company && <p className="auth-error">{errors.company.message as string}</p>}
                </div>
                <div>
                  <label className="auth-label">Your Designation</label>
                  <input {...register('designation')} placeholder="e.g. HR Manager" className="auth-input" />
                  {errors.designation && <p className="auth-error">{errors.designation.message as string}</p>}
                </div>
                <div>
                  <label className="auth-label">Location</label>
                  <input {...register('location')} placeholder="City, Country" className="auth-input" />
                  {errors.location && <p className="auth-error">{errors.location.message as string}</p>}
                </div>
                <div>
                  <label className="auth-label">Industry</label>
                  <select {...register('industry')} className="auth-input">
                    <option value="">Select industry</option>
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                  {errors.industry && <p className="auth-error">{errors.industry.message as string}</p>}
                </div>
                <div>
                  <label className="auth-label">Company Size</label>
                  <select {...register('companySize')} className="auth-input">
                    <option value="">Select size</option>
                    {COMPANY_SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
                  </select>
                  {errors.companySize && <p className="auth-error">{errors.companySize.message as string}</p>}
                </div>
                <div className="col-span-2">
                  <label className="auth-label">Phone <span style={{ color: 'rgba(255,255,255,0.3)' }}>(optional)</span></label>
                  <input {...register('phone')} placeholder="+91 XXXXX XXXXX" className="auth-input" />
                </div>
              </div>
            )}

            <button type="submit" disabled={isSubmitting} className="auth-btn !mt-6">
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <><span>Complete Setup</span><ArrowRight size={16} /></>}
            </button>
          </form>
        </div>

        {isNewGoogleUser && (
          <button
            onClick={() => setSelectedRole(null)}
            className="block text-center text-xs mt-4 mx-auto"
            style={{ color: 'rgba(255,255,255,0.25)' }}
          >
            ← Change role
          </button>
        )}
        <p className="text-center text-xs mt-4" style={{ color: 'rgba(255,255,255,0.2)' }}>
          You can update your profile anytime from the dashboard.
        </p>
      </div>
    </div>
  )
}

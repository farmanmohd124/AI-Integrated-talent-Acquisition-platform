import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { PlusCircle, Briefcase, Users, BarChart3, Eye, ChevronDown, Loader2, CheckCircle } from 'lucide-react'
import { HrSidebar } from '@/components/common/Sidebar'
import { jobsApi, applicationsApi, interviewsApi, authApi } from '@/services/api'
import { formatDate, getStatusBadgeClass, getScoreColor, getScoreBarColor } from '@/utils/cn'
import toast from 'react-hot-toast'

// ===== HR JOBS =====
export default function HrJobs() {
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    jobsApi.getMine()
      .then(r => setJobs(r.data.data))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false))
  }, [])

  const closeJob = async (id: number) => {
    if (!confirm('Close this job posting?')) return
    try {
      await jobsApi.close(id)
      setJobs(prev => prev.map(j => j.id === id ? { ...j, status: 'CLOSED' } : j))
      toast.success('Job closed')
    } catch { toast.error('Failed to close job') }
  }

  return (
    <HrSidebar>
      <div className="container-app py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-bold text-gray-900">My Job Postings</h1>
          <Link to="/hr/jobs/create" className="btn-primary"><PlusCircle size={16} /> Post New Job</Link>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-5">No jobs posted yet</p>
            <Link to="/hr/jobs/create" className="btn-primary">Post First Job</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.id} className="card p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{job.title}</h3>
                  <div className="flex gap-3 mt-1 text-xs text-gray-400">
                    <span>{job.department}</span>
                    <span>·</span>
                    <span>{job.location}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Users size={11} />{job.applicantCount} applicants</span>
                    <span>·</span>
                    <span>Posted {formatDate(job.createdAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${getStatusBadgeClass(job.status)}`}>{job.status}</span>
                  <Link to={`/hr/applications?jobId=${job.id}`} className="btn-ghost text-sm py-1.5 px-3">
                    <BarChart3 size={14} /> View Applications
                  </Link>
                  {job.status === 'ACTIVE' && (
                    <button onClick={() => closeJob(job.id)} className="btn-ghost text-sm py-1.5 px-3 text-red-500 hover:bg-red-50">
                      Close
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </HrSidebar>
  )
}

// ===== CREATE JOB =====
export function CreateJob() {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async (data: any) => {
    try {
      await jobsApi.create(data)
      toast.success('Job posted successfully!')
      navigate('/hr/jobs')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to post job')
    }
  }

  return (
    <HrSidebar>
      <div className="container-app py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-gray-900">Post a New Job</h1>
          <p className="text-gray-500 text-sm mt-1">Fill in the details. AI interview will be configured automatically.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="card-flat space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Job Title *</label>
              <input {...register('title', { required: 'Required' })} className="input" placeholder="e.g. Senior React Developer" />
              {errors.title && <p className="error-msg">{errors.title.message as string}</p>}
            </div>
            <div>
              <label className="label">Department *</label>
              <input {...register('department', { required: 'Required' })} className="input" placeholder="Engineering, Sales..." />
              {errors.department && <p className="error-msg">{errors.department.message as string}</p>}
            </div>
            <div>
              <label className="label">Location *</label>
              <input {...register('location', { required: 'Required' })} className="input" placeholder="Bangalore / Remote" />
            </div>
            <div>
              <label className="label">Work Type</label>
              <select {...register('workType')} className="input">
                <option value="ONSITE">On-site</option>
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="label">Experience Range</label>
              <input {...register('experienceRange')} className="input" placeholder="3–6 years" />
            </div>
            <div>
              <label className="label">Salary Range</label>
              <input {...register('salaryRange')} className="input" placeholder="₹15–25 LPA" />
            </div>
            <div>
              <label className="label">Education</label>
              <input {...register('educationRequirement')} className="input" placeholder="B.Tech / B.E." />
            </div>
            <div className="col-span-2">
              <label className="label">Job Description *</label>
              <textarea {...register('description', { required: 'Required' })} rows={5} className="input resize-none" placeholder="Describe the role, responsibilities, and impact..." />
              {errors.description && <p className="error-msg">{errors.description.message as string}</p>}
            </div>
            <div className="col-span-2">
              <label className="label">Requirements</label>
              <textarea {...register('requirements')} rows={3} className="input resize-none" placeholder="Skills, qualifications, certifications..." />
            </div>
            <div className="col-span-2">
              <label className="label">Required Skills (comma-separated)</label>
              <input {...register('requiredSkills')} className="input" placeholder="React, TypeScript, Node.js, REST APIs" />
            </div>
            <div>
              <label className="label">Interview Questions</label>
              <select {...register('interviewQuestionCount')} className="input">
                {[5, 6, 7, 8, 10].map(n => <option key={n} value={n}>{n} questions</option>)}
              </select>
            </div>
            <div>
              <label className="label">Passing Score</label>
              <select {...register('passingScore')} className="input">
                {[50, 55, 60, 65, 70, 75, 80].map(n => <option key={n} value={n}>{n}% minimum</option>)}
              </select>
            </div>
          </div>
          <div className="pt-4 border-t border-gray-100">
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center py-3">
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </HrSidebar>
  )
}

// ===== HR APPLICATIONS =====
export function HrApplications() {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const navigate = useNavigate()

  useEffect(() => {
    applicationsApi.getAll()
      .then(r => setApps(r.data.data))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await applicationsApi.updateStatus(id, { status })
      setApps(prev => prev.map(a => a.id === id ? { ...a, status: res.data.data.status } : a))
      toast.success('Status updated')
    } catch { toast.error('Failed to update') }
  }

  const statuses = ['ALL', 'APPLIED', 'AI_INTERVIEW_COMPLETED', 'SHORTLISTED', 'REJECTED']
  const filtered = filter === 'ALL' ? apps : apps.filter(a => a.status === filter)

  return (
    <HrSidebar>
      <div className="container-app py-8 max-w-6xl">
        <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">All Applications</h1>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {statuses.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === s ? 'bg-brand-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {s.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Users size={40} className="mx-auto mb-3 opacity-30" />
            <p>No applications found</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase">Candidate</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase">Job</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase">Score</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(app => (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold text-xs shrink-0">
                          {app.candidateName?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{app.candidateName}</p>
                          <p className="text-gray-400 text-xs">{app.candidateEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{app.jobTitle}</td>
                    <td className="px-5 py-4">
                      <select
                        value={app.status}
                        onChange={e => updateStatus(app.id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:border-brand-500"
                      >
                        {['APPLIED','SCREENING','AI_INTERVIEW_PENDING','AI_INTERVIEW_COMPLETED','HR_REVIEW','SHORTLISTED','OFFERED','HIRED','REJECTED'].map(s => (
                          <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {app.interviewScore != null ? (
                        <span className={`font-bold ${getScoreColor(app.interviewScore)}`}>{app.interviewScore}/100</span>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {app.interviewScore != null && (
                        <Link to={`/hr/scorecard/${app.id}`} className="btn-ghost text-xs py-1.5 px-3">
                          <Eye size={13} /> Scorecard
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </HrSidebar>
  )
}

// ===== CANDIDATE SCORECARD =====
export function CandidateScorecard() {
  const { interviewId } = useParams()
  const [interview, setInterview] = useState<any>(null)
  const [overriding, setOverriding] = useState(false)
  const [overrideScore, setOverrideScore] = useState('')
  const [overrideReason, setOverrideReason] = useState('')

  useEffect(() => {
    if (interviewId) {
      // For HR, interviewId param is actually applicationId — fetch interview by application
      applicationsApi.getAll().then(r => {
        const app = r.data.data.find((a: any) => String(a.id) === interviewId)
        if (app?.interviewScore != null) {
          // We need the interview, but we only have applicationId
          // Workaround: use a dedicated call if available, or show what we have
          setInterview(app)
        }
      }).catch(() => toast.error('Could not load scorecard'))
    }
  }, [interviewId])

  if (!interview) return (
    <HrSidebar>
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </HrSidebar>
  )

  return (
    <HrSidebar>
      <div className="container-app py-8 max-w-3xl">
        <h1 className="font-display text-2xl font-bold text-gray-900 mb-2">{interview.candidateName}</h1>
        <p className="text-gray-500 text-sm mb-6">{interview.jobTitle} · Applied {formatDate(interview.appliedAt)}</p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-flat text-center">
            <p className="text-gray-400 text-sm mb-2">Overall Score</p>
            <p className={`font-display text-5xl font-bold ${getScoreColor(interview.interviewScore)}`}>
              {interview.interviewScore}
            </p>
            <p className="text-gray-400 text-sm mt-1">/ 100</p>
            {interview.interviewRecommendation && (
              <span className={`badge mt-3 ${getStatusBadgeClass(interview.interviewRecommendation)}`}>
                {interview.interviewRecommendation.replace('_', ' ')}
              </span>
            )}
          </div>
          <div className="card-flat flex flex-col gap-3 justify-center">
            <p className="text-sm font-medium text-gray-700">Update Application Status</p>
            <select
              className="input"
              value={interview.status}
              onChange={async e => {
                const newStatus = e.target.value
                await applicationsApi.updateStatus(interview.id, { status: newStatus })
                setInterview((prev: any) => ({ ...prev, status: newStatus }))
                toast.success('Status updated')
              }}
            >
              {['HR_REVIEW','SHORTLISTED','HUMAN_INTERVIEW_SCHEDULED','OFFERED','HIRED','REJECTED'].map(s => (
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </HrSidebar>
  )
}

// ===== HR PROFILE =====
export function HrProfile() {
  const [form, setForm] = useState<any>({})
  const [saving, setSaving] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [showPw, setShowPw] = useState(false)

  useEffect(() => {
    authApi.getMe().then(r => setForm(r.data.data))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await authApi.updateProfile(form)
      toast.success('Profile saved!')
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  const handleChangePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error("New passwords don't match"); return }
    if (pwForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setPwSaving(true)
    try {
      await authApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed successfully!')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setPwSaving(false) }
  }

  return (
    <HrSidebar>
      <div className="container-app py-8 max-w-2xl">
        <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">HR Profile</h1>
        <div className="card-flat space-y-4">
          {[
            { label: 'Full Name', key: 'fullName' },
            { label: 'Phone', key: 'phone' },
            { label: 'Company', key: 'company' },
            { label: 'Designation', key: 'designation' },
            { label: 'Industry', key: 'industry' },
            { label: 'Company Size', key: 'companySize' },
          ].map(({ label, key }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input type="text" value={form[key] || ''} onChange={e => setForm((p: any) => ({ ...p, [key]: e.target.value }))} className="input" />
            </div>
          ))}
          <button onClick={handleSave} disabled={saving} className="btn-primary w-full justify-center">
            {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save Profile'}
          </button>
        </div>

        {/* Change Password */}
        <div className="card-flat mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-gray-900">Change Password</h2>
            <button onClick={() => setShowPw(v => !v)} className="text-sm text-brand-600 font-medium hover:underline">
              {showPw ? 'Cancel' : 'Change'}
            </button>
          </div>
          {showPw && (
            <>
              {[
                { label: 'Current Password', key: 'currentPassword' },
                { label: 'New Password', key: 'newPassword' },
                { label: 'Confirm New Password', key: 'confirmPassword' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <input
                    type="password"
                    value={pwForm[key as keyof typeof pwForm]}
                    onChange={e => setPwForm(p => ({ ...p, [key]: e.target.value }))}
                    className="input"
                    placeholder="••••••••"
                  />
                </div>
              ))}
              <button onClick={handleChangePassword} disabled={pwSaving} className="btn-primary w-full justify-center">
                {pwSaving ? <Loader2 size={16} className="animate-spin" /> : 'Update Password'}
              </button>
            </>
          )}
        </div>
      </div>
    </HrSidebar>
  )
}

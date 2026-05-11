import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { MapPin, Briefcase, Clock, Users, CheckCircle, Loader2, BarChart3, Star, AlertCircle } from 'lucide-react'
import { CandidateSidebar } from '@/components/common/Sidebar'
import { jobsApi, applicationsApi, interviewsApi } from '@/services/api'
import { formatDate, getStatusBadgeClass, getScoreColor, getScoreBarColor } from '@/utils/cn'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

// ===== JOB DETAIL =====
export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [job, setJob] = useState<any>(null)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)

  useEffect(() => {
    jobsApi.getById(Number(id))
      .then(r => setJob(r.data.data))
      .catch(() => toast.error('Job not found'))
  }, [id])

  const handleApply = async () => {
    if (!user?.profileComplete) {
      toast.error('Complete your profile before applying.')
      navigate('/profile-setup')
      return
    }
    setApplying(true)
    try {
      await applicationsApi.apply({ jobId: Number(id) })
      setApplied(true)
      toast.success('Application submitted! Complete your AI interview to move forward.')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to apply')
    } finally {
      setApplying(false)
    }
  }

  if (!job) return (
    <CandidateSidebar>
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </CandidateSidebar>
  )

  return (
    <CandidateSidebar>
      <div className="container-app py-8 max-w-4xl">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="card-flat">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-gray-500 text-xl">
                  {job.createdByCompany?.charAt(0)}
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold text-gray-900">{job.title}</h1>
                  <p className="text-gray-500">{job.createdByCompany}</p>
                  <div className="flex flex-wrap gap-3 mt-2">
                    <span className="flex items-center gap-1 text-xs text-gray-400"><MapPin size={12} /> {job.location}</span>
                    {job.workType && <span className="flex items-center gap-1 text-xs text-gray-400"><Briefcase size={12} /> {job.workType}</span>}
                    {job.experienceRange && <span className="flex items-center gap-1 text-xs text-gray-400"><Clock size={12} /> {job.experienceRange}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="card-flat">
              <h3 className="font-display font-bold text-lg text-gray-900 mb-3">Job Description</h3>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>
            {job.requirements && (
              <div className="card-flat">
                <h3 className="font-display font-bold text-lg text-gray-900 mb-3">Requirements</h3>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{job.requirements}</p>
              </div>
            )}
            {job.requiredSkills && (
              <div className="card-flat">
                <h3 className="font-display font-bold text-lg text-gray-900 mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.split(',').map((s: string) => (
                    <span key={s} className="bg-brand-50 text-brand-700 text-sm px-3 py-1 rounded-full">{s.trim()}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card-flat">
              {applied ? (
                <div className="text-center">
                  <CheckCircle size={32} className="text-green-500 mx-auto mb-2" />
                  <p className="font-semibold text-gray-900 mb-1">Applied!</p>
                  <p className="text-gray-500 text-xs mb-4">Complete your AI interview to advance</p>
                  <Link to="/candidate/applications" className="btn-primary w-full justify-center text-sm">
                    View Application
                  </Link>
                </div>
              ) : (
                <>
                  {job.salaryRange && (
                    <div className="mb-4 pb-4 border-b border-gray-100">
                      <p className="text-xs text-gray-400 mb-0.5">Salary</p>
                      <p className="font-bold text-gray-900">{job.salaryRange}</p>
                    </div>
                  )}
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between"><span className="text-gray-400">Department</span><span className="text-gray-700">{job.department}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Interview rounds</span><span className="text-gray-700">{job.interviewQuestionCount} questions</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Posted</span><span className="text-gray-700">{formatDate(job.createdAt)}</span></div>
                  </div>
                  {!user?.profileComplete && (
                    <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 mb-3">
                      <AlertCircle size={14} className="text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-amber-700 text-xs">Complete your profile to apply for this job.</p>
                    </div>
                  )}
                  <button onClick={handleApply} disabled={applying} className="btn-primary w-full justify-center py-3">
                    {applying ? <Loader2 size={16} className="animate-spin" /> : 'Apply Now'}
                  </button>
                  <p className="text-xs text-gray-400 text-center mt-2">AI interview required after applying</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </CandidateSidebar>
  )
}

// ===== INTERVIEW RESULT =====
export function InterviewResult() {
  const { interviewId } = useParams()
  const [interview, setInterview] = useState<any>(null)

  useEffect(() => {
    if (interviewId) {
      interviewsApi.getById(Number(interviewId))
        .then(r => setInterview(r.data.data))
        .catch(() => toast.error('Could not load result'))
    }
  }, [interviewId])

  if (!interview) return (
    <CandidateSidebar>
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </CandidateSidebar>
  )

  const scoreCategories = [
    { label: 'Technical', score: interview.technicalScore },
    { label: 'Behavioral', score: interview.behavioralScore },
    { label: 'Communication', score: interview.communicationScore },
    { label: 'Situational', score: interview.situationalScore },
    { label: 'Culture Fit', score: interview.cultureFitScore },
  ].filter(c => c.score != null)

  return (
    <CandidateSidebar>
      <div className="container-app py-8 max-w-3xl">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-brand-50 border-4 border-brand-200 flex items-center justify-center mx-auto mb-4">
            <span className="font-display text-3xl font-bold text-brand-500">{interview.overallScore}</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Interview Complete</h1>
          <p className="text-gray-500 mt-1">{interview.jobTitle}</p>
          {interview.recommendation && (
            <span className={`badge mt-3 ${getStatusBadgeClass(interview.recommendation)} text-sm px-4 py-1`}>
              {interview.recommendation.replace('_', ' ')}
            </span>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Score breakdown */}
          <div className="card-flat">
            <h3 className="font-display font-bold text-gray-900 mb-4">Score Breakdown</h3>
            <div className="space-y-3">
              {scoreCategories.map(({ label, score }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{label}</span>
                    <span className={`font-bold ${getScoreColor(score)}`}>{score}</span>
                  </div>
                  <div className="score-bar">
                    <div className={`score-bar-fill ${getScoreBarColor(score)}`} style={{ width: `${score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback */}
          <div className="card-flat">
            <h3 className="font-display font-bold text-gray-900 mb-4">AI Feedback</h3>
            {interview.aiSummary && (
              <div className="mb-4">
                <p className="text-xs text-gray-400 font-medium mb-1">SUMMARY</p>
                <p className="text-gray-600 text-sm">{interview.aiSummary}</p>
              </div>
            )}
            {interview.strengths && (
              <div className="mb-4">
                <p className="text-xs text-green-600 font-medium mb-1">✓ STRENGTHS</p>
                <p className="text-gray-600 text-sm whitespace-pre-line">{interview.strengths}</p>
              </div>
            )}
            {interview.areasForImprovement && (
              <div>
                <p className="text-xs text-amber-600 font-medium mb-1">↑ AREAS TO IMPROVE</p>
                <p className="text-gray-600 text-sm whitespace-pre-line">{interview.areasForImprovement}</p>
              </div>
            )}
          </div>
        </div>

        <Link to="/candidate/applications" className="btn-secondary w-full justify-center">
          Back to Applications
        </Link>
      </div>
    </CandidateSidebar>
  )
}

// ===== PROFILE =====
export function CandidateProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<any>({})
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [showPw, setShowPw] = useState(false)

  useEffect(() => {
    import('@/services/api').then(({ authApi }) => {
      authApi.getMe().then(r => { setProfile(r.data.data); setForm(r.data.data) })
    })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const { authApi } = await import('@/services/api')
      const res = await authApi.updateProfile(form)
      setProfile(res.data.data)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  const handleChangePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error("New passwords don't match"); return }
    if (pwForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setPwSaving(true)
    try {
      const { authApi } = await import('@/services/api')
      await authApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed successfully!')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setPwSaving(false) }
  }

  return (
    <CandidateSidebar>
      <div className="container-app py-8 max-w-2xl">
        <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">My Profile</h1>
        <div className="card-flat space-y-5">
          {[
            { label: 'Full Name', key: 'fullName', type: 'text' },
            { label: 'Phone', key: 'phone', type: 'tel' },
            { label: 'Location', key: 'location', type: 'text' },
            { label: 'Current Title', key: 'currentTitle', type: 'text' },
            { label: 'Years of Experience', key: 'yearsOfExperience', type: 'number' },
            { label: 'LinkedIn URL', key: 'linkedinUrl', type: 'url' },
            { label: 'Education', key: 'education', type: 'text' },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input type={type} value={form[key] || ''} onChange={e => setForm((p: any) => ({ ...p, [key]: e.target.value }))} className="input" />
            </div>
          ))}
          <div>
            <label className="label">Skills (comma separated)</label>
            <textarea rows={3} value={form.skills || ''} onChange={e => setForm((p: any) => ({ ...p, skills: e.target.value }))} className="input resize-none" placeholder="React, TypeScript, Node.js, AWS..." />
          </div>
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
    </CandidateSidebar>
  )
}

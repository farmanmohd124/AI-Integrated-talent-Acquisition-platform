import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, FileText, Trophy, Clock, ArrowRight, Zap, AlertCircle } from 'lucide-react'
import { CandidateSidebar } from '@/components/common/Sidebar'
import { dashboardApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { formatDate, getStatusBadgeClass } from '@/utils/cn'
import toast from 'react-hot-toast'

export default function CandidateDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.getCandidate()
      .then(r => setStats(r.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  const statCards = [
    { label: 'Applications', value: stats?.totalApplications ?? 0, icon: FileText, color: 'text-blue-500 bg-blue-50' },
    { label: 'Pending Interviews', value: stats?.pendingInterviews ?? 0, icon: Clock, color: 'text-amber-500 bg-amber-50' },
    { label: 'Completed', value: stats?.completedInterviews ?? 0, icon: Zap, color: 'text-brand-500 bg-brand-50' },
    { label: 'Shortlisted', value: stats?.shortlisted ?? 0, icon: Trophy, color: 'text-green-500 bg-green-50' },
  ]

  return (
    <CandidateSidebar>
      <div className="container-app py-8 max-w-5xl">
        {/* Profile incomplete banner */}
        {!user?.profileComplete && (
          <div className="flex items-center gap-4 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-6">
            <AlertCircle size={20} className="text-amber-500 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-amber-800 font-semibold text-sm">Your profile is incomplete</p>
              <p className="text-amber-600 text-xs mt-0.5">Complete your profile to apply for jobs and take AI interviews.</p>
            </div>
            <Link to="/profile-setup" className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
              Complete now
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-gray-900">
            Good {getGreeting()}, {user?.fullName?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">Here's your job search overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                <Icon size={18} />
              </div>
              <p className="font-display text-2xl font-bold text-gray-900">{loading ? '—' : value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* CTA if no applications */}
        {!loading && stats?.totalApplications === 0 && (
          <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl p-8 text-white mb-8">
            <h2 className="font-display text-xl font-bold mb-2">Start your job search!</h2>
            <p className="text-brand-100 text-sm mb-5">Browse open positions and apply. AI interviews are available 24/7.</p>
            <Link to="/candidate/jobs" className="bg-white text-brand-600 font-semibold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 hover:bg-brand-50 transition-colors">
              Browse Jobs <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Recent applications */}
        {stats?.recentApplications?.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-gray-900">Recent Applications</h2>
              <Link to="/candidate/applications" className="text-brand-500 text-sm font-medium hover:underline flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-3">
              {stats.recentApplications.map((app: any) => (
                <div key={app.id} className="card-flat flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-gray-500 text-sm">
                      {app.company?.charAt(0) || app.jobTitle?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{app.jobTitle}</p>
                      <p className="text-xs text-gray-400">{app.company} · Applied {formatDate(app.appliedAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {app.interviewScore && (
                      <span className="text-sm font-bold text-brand-500">{app.interviewScore}/100</span>
                    )}
                    <span className={`badge ${getStatusBadgeClass(app.status)} text-xs`}>
                      {app.status.replace(/_/g, ' ')}
                    </span>
                    {app.status === 'AI_INTERVIEW_PENDING' && (
                      <Link to={`/candidate/interview/${app.id}`} className="btn-primary text-xs py-1.5 px-3">
                        Start Interview
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </CandidateSidebar>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

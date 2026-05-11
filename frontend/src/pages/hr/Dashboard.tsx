import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Users, BarChart3, Clock, Trophy, TrendingUp, ArrowRight, PlusCircle, AlertCircle } from 'lucide-react'
import { HrSidebar } from '@/components/common/Sidebar'
import { dashboardApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { formatDate, getStatusBadgeClass, getScoreColor } from '@/utils/cn'
import toast from 'react-hot-toast'

export default function HrDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.getHr()
      .then(r => setStats(r.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  const statCards = [
    { label: 'Active Jobs', value: stats?.activeJobs ?? 0, icon: Briefcase, color: 'text-brand-500 bg-brand-50' },
    { label: 'Total Applications', value: stats?.totalApplications ?? 0, icon: Users, color: 'text-blue-500 bg-blue-50' },
    { label: 'Pending Review', value: stats?.pendingReview ?? 0, icon: Clock, color: 'text-amber-500 bg-amber-50' },
    { label: 'Completed Interviews', value: stats?.completedInterviews ?? 0, icon: BarChart3, color: 'text-purple-500 bg-purple-50' },
    { label: 'Shortlisted', value: stats?.shortlisted ?? 0, icon: TrendingUp, color: 'text-green-500 bg-green-50' },
    { label: 'Hired', value: stats?.hired ?? 0, icon: Trophy, color: 'text-emerald-500 bg-emerald-50' },
  ]

  return (
    <HrSidebar>
      <div className="container-app py-8 max-w-6xl">
        {/* Profile incomplete banner */}
        {!user?.profileComplete && (
          <div className="flex items-center gap-4 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-6">
            <AlertCircle size={20} className="text-amber-500 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-amber-800 font-semibold text-sm">Your profile is incomplete</p>
              <p className="text-amber-600 text-xs mt-0.5">Complete your profile to post jobs and manage applications.</p>
            </div>
            <Link to="/profile-setup" className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
              Complete now
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">
              Welcome back, {user?.fullName?.split(' ')[0]}!
            </h1>
            <p className="text-gray-500 text-sm mt-1">{user?.company} · HR Dashboard</p>
          </div>
          <Link to="/hr/jobs/create" className="btn-primary">
            <PlusCircle size={16} /> Post a Job
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card text-center">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-2 mx-auto`}>
                <Icon size={18} />
              </div>
              <p className="font-display text-2xl font-bold text-gray-900">{loading ? '—' : value}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-tight">{label}</p>
            </div>
          ))}
        </div>

        {/* Avg score */}
        {stats?.averageScore && (
          <div className="bg-gradient-to-r from-brand-500 to-brand-700 rounded-2xl p-6 text-white mb-8 flex items-center justify-between">
            <div>
              <p className="text-brand-100 text-sm mb-1">Average Interview Score</p>
              <p className="font-display text-4xl font-bold">{Math.round(stats.averageScore)}<span className="text-2xl text-brand-200">/100</span></p>
            </div>
            <BarChart3 size={48} className="text-brand-300 opacity-60" />
          </div>
        )}

        {/* Recent Applications */}
        {stats?.recentApplications?.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-gray-900">Recent Applications</h2>
              <Link to="/hr/applications" className="text-brand-500 text-sm font-medium hover:underline flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Candidate</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Job</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Score</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.recentApplications.map((app: any) => (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold text-xs">
                            {app.candidateName?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{app.candidateName}</p>
                            <p className="text-gray-400 text-xs">{app.candidateEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{app.jobTitle}</td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {app.interviewScore != null ? (
                          <span className={`font-bold ${getScoreColor(app.interviewScore)}`}>{app.interviewScore}</span>
                        ) : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-5 py-3.5 text-right text-gray-400 text-xs">{formatDate(app.appliedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && stats?.totalApplications === 0 && (
          <div className="text-center py-20">
            <Briefcase size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-5">No activity yet. Post your first job to get started.</p>
            <Link to="/hr/jobs/create" className="btn-primary">Post First Job</Link>
          </div>
        )}
      </div>
    </HrSidebar>
  )
}

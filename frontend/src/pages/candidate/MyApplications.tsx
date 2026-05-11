// ===== MyApplications.tsx =====
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, ArrowRight, BarChart3 } from 'lucide-react'
import { CandidateSidebar } from '@/components/common/Sidebar'
import { applicationsApi } from '@/services/api'
import { formatDate, getStatusBadgeClass, getScoreColor } from '@/utils/cn'
import toast from 'react-hot-toast'

export default function MyApplications() {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    applicationsApi.getMine()
      .then(r => setApps(r.data.data))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <CandidateSidebar>
      <div className="container-app py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-500 text-sm mt-1">{apps.length} total applications</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : apps.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No applications yet</p>
            <Link to="/candidate/jobs" className="btn-primary">Browse Jobs</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {apps.map(app => (
              <div key={app.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                      {app.company?.charAt(0) || 'C'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{app.jobTitle}</h3>
                      <p className="text-gray-400 text-sm">{app.company}</p>
                      <p className="text-gray-400 text-xs mt-1">Applied {formatDate(app.appliedAt)}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                      {app.status.replace(/_/g, ' ')}
                    </span>
                    {app.interviewScore != null && (
                      <div className="flex items-center gap-1.5">
                        <BarChart3 size={13} className="text-gray-400" />
                        <span className={`font-bold text-sm ${getScoreColor(app.interviewScore)}`}>
                          {app.interviewScore}/100
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {app.status === 'AI_INTERVIEW_PENDING' && (
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <p className="text-amber-600 text-sm font-medium">🎤 AI Interview ready to start</p>
                    <Link to={`/candidate/interview/${app.id}`} className="btn-primary text-sm py-2 px-4">
                      Start Interview <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateSidebar>
  )
}

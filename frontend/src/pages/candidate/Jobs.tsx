import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Clock, Briefcase, ArrowRight, Users } from 'lucide-react'
import { CandidateSidebar } from '@/components/common/Sidebar'
import { jobsApi } from '@/services/api'
import { formatDate } from '@/utils/cn'
import toast from 'react-hot-toast'

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const fetchJobs = (kw?: string) => {
    setLoading(true)
    jobsApi.getAll(kw)
      .then(r => setJobs(r.data.data))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchJobs() }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchJobs(search)
  }

  return (
    <CandidateSidebar>
      <div className="container-app py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-gray-900 mb-1">Browse Jobs</h1>
          <p className="text-gray-500 text-sm">{jobs.length} open positions available</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              type="text"
              placeholder="Search jobs, skills, departments..."
              className="input pl-10"
            />
          </div>
          <button type="submit" className="btn-primary px-5">Search</button>
        </form>

        {/* Jobs list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Briefcase size={40} className="mx-auto mb-3 opacity-30" />
            <p>No jobs found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.id} className="card p-6 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-gray-500 text-lg shrink-0">
                      {job.createdByCompany?.charAt(0) || 'C'}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display font-bold text-gray-900 text-lg">{job.title}</h3>
                      <p className="text-gray-500 text-sm">{job.createdByCompany}</p>
                      <div className="flex flex-wrap gap-3 mt-2">
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <MapPin size={12} /> {job.location}
                        </span>
                        {job.workType && (
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Briefcase size={12} /> {job.workType}
                          </span>
                        )}
                        {job.experienceRange && (
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock size={12} /> {job.experienceRange}
                          </span>
                        )}
                        {job.applicantCount > 0 && (
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Users size={12} /> {job.applicantCount} applicants
                          </span>
                        )}
                      </div>
                      {job.requiredSkills && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {job.requiredSkills.split(',').slice(0, 4).map((s: string) => (
                            <span key={s} className="bg-gray-100 text-gray-600 text-xs px-2.5 py-0.5 rounded-full">{s.trim()}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3 shrink-0">
                  {job.salaryRange && (
                    <span className="text-sm font-semibold text-gray-900">{job.salaryRange}</span>
                  )}
                  <span className="text-xs text-gray-400">{formatDate(job.createdAt)}</span>
                  <Link to={`/candidate/jobs/${job.id}`} className="btn-primary text-sm py-2 px-4">
                    View & Apply <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateSidebar>
  )
}

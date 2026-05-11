import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('hireiq_user')
  if (stored) {
    try {
      const user = JSON.parse(stored)
      if (user?.token) config.headers.Authorization = `Bearer ${user.token}`
    } catch { /* ignore */ }
  }
  return config
})

// Auto-refresh on 401 — try refresh token before logging out
let isRefreshing = false
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = []

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach(p => error ? p.reject(error) : p.resolve(token!))
  failedQueue = []
}

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status !== 401 || original._retry) return Promise.reject(err)

    const stored = localStorage.getItem('hireiq_user')
    if (!stored) { window.location.href = '/login'; return Promise.reject(err) }

    let userData: any
    try { userData = JSON.parse(stored) } catch { window.location.href = '/login'; return Promise.reject(err) }

    if (!userData?.refreshToken) {
      localStorage.removeItem('hireiq_user')
      window.location.href = '/login'
      return Promise.reject(err)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => { original.headers.Authorization = `Bearer ${token}`; resolve(api(original)) },
          reject,
        })
      })
    }

    original._retry = true
    isRefreshing = true

    try {
      const res = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken: userData.refreshToken })
      const { token, refreshToken } = res.data.data
      const updated = { ...userData, token, refreshToken }
      localStorage.setItem('hireiq_user', JSON.stringify(updated))
      api.defaults.headers.common.Authorization = `Bearer ${token}`
      processQueue(null, token)
      original.headers.Authorization = `Bearer ${token}`
      return api(original)
    } catch (refreshError) {
      processQueue(refreshError, null)
      localStorage.removeItem('hireiq_user')
      window.location.href = '/login'
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

// ===== AUTH =====
export const authApi = {
  registerCandidate: (data: object) => api.post('/auth/register/candidate', data),
  registerHr: (data: object) => api.post('/auth/register/hr', data),
  login: (data: object) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: object) => api.put('/auth/me', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) => api.post('/auth/reset-password', { token, newPassword }),
  verifyEmail: (token: string) => api.get(`/auth/verify-email?token=${token}`),
  resendVerification: (email: string) => api.post('/auth/resend-verification', { email }),
  completeProfile: (data: object) => api.post('/auth/complete-profile', data),
  changePassword: (data: object) => api.post('/auth/change-password', data),
}

// ===== JOBS =====
export const jobsApi = {
  getAll: (keyword?: string) => api.get('/jobs', { params: keyword ? { keyword } : {} }),
  getById: (id: number) => api.get(`/jobs/${id}`),
  create: (data: object) => api.post('/jobs', data),
  update: (id: number, data: object) => api.put(`/jobs/${id}`, data),
  close: (id: number) => api.patch(`/jobs/${id}/close`),
  getMine: () => api.get('/jobs/mine'),
}

// ===== APPLICATIONS =====
export const applicationsApi = {
  apply: (data: object) => api.post('/applications', data),
  getMine: () => api.get('/applications/mine'),
  getByJob: (jobId: number) => api.get(`/applications/job/${jobId}`),
  getAll: () => api.get('/applications/all'),
  updateStatus: (id: number, data: object) => api.patch(`/applications/${id}/status`, data),
}

// ===== INTERVIEWS =====
export const interviewsApi = {
  start: (applicationId: number) => api.post('/interviews/start', { applicationId }),
  getNextQuestion: (interviewId: number) => api.get(`/interviews/${interviewId}/next-question`),
  submitAnswer: (data: object) => api.post('/interviews/answer', data),
  complete: (data: object) => api.post('/interviews/complete', data),
  getById: (id: number) => api.get(`/interviews/${id}`),
  hrOverride: (data: object) => api.patch('/interviews/hr-override', data),
}

// ===== DASHBOARD =====
export const dashboardApi = {
  getHr: () => api.get('/dashboard/hr'),
  getCandidate: () => api.get('/dashboard/candidate'),
}

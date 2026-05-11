import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export function formatDateTime(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

export function getStatusBadgeClass(status: string) {
  const map: Record<string, string> = {
    APPLIED: 'badge-blue',
    SCREENING: 'badge-purple',
    AI_INTERVIEW_PENDING: 'badge-amber',
    AI_INTERVIEW_COMPLETED: 'badge-purple',
    HR_REVIEW: 'badge-amber',
    SHORTLISTED: 'badge-green',
    HUMAN_INTERVIEW_SCHEDULED: 'badge-blue',
    OFFERED: 'badge-green',
    HIRED: 'badge-green',
    REJECTED: 'badge-red',
    WITHDRAWN: 'badge-gray',
    ACTIVE: 'badge-green',
    PAUSED: 'badge-amber',
    CLOSED: 'badge-gray',
    DRAFT: 'badge-gray',
    STRONG_HIRE: 'badge-green',
    HIRE: 'badge-green',
    HOLD: 'badge-amber',
    NO_HIRE: 'badge-red',
    COMPLETED: 'badge-green',
    IN_PROGRESS: 'badge-blue',
    NOT_STARTED: 'badge-gray',
  }
  return map[status] || 'badge-gray'
}

export function getScoreColor(score: number) {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-amber-600'
  return 'text-red-500'
}

export function getScoreBarColor(score: number) {
  if (score >= 80) return 'bg-green-500'
  if (score >= 60) return 'bg-amber-500'
  return 'bg-red-500'
}

export function truncate(str: string, n: number) {
  return str?.length > n ? str.slice(0, n) + '…' : str
}

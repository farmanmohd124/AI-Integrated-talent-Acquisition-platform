import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

interface Props {
  role: 'CANDIDATE' | 'HR' | 'ADMIN'
}

export function ProtectedRoute({ role }: Props) {
  const { user, isLoading } = useAuth()

  if (isLoading) return (
    <div className="flex items-center justify-center h-screen bg-[#0d0d14]">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={user.role === 'HR' ? '/hr' : '/candidate'} replace />

  return <Outlet />
}

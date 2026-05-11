import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

interface User {
  userId: number
  email: string
  fullName: string
  role: 'CANDIDATE' | 'HR' | 'ADMIN'
  company?: string
  token: string
  refreshToken?: string
  emailVerified: boolean
  profileComplete: boolean
}

interface AuthContextType {
  user: User | null
  login: (data: User) => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('hireiq_user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { localStorage.removeItem('hireiq_user') }
    }
    setIsLoading(false)
  }, [])

  const login = (data: User) => {
    setUser(data)
    localStorage.setItem('hireiq_user', JSON.stringify(data))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('hireiq_user')
    sessionStorage.removeItem('hireiq_new_google_user')
  }

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev
      const updated = { ...prev, ...updates }
      localStorage.setItem('hireiq_user', JSON.stringify(updated))
      return updated
    })
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

// Redirects already-authenticated users away from /login, /register, etc.
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()

  if (isLoading) return (
    <div className="flex items-center justify-center h-screen bg-[#0d0d14]">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (user) return <Navigate to={user.role === 'HR' ? '/hr' : '/candidate'} replace />

  return <>{children}</>
}

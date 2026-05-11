import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import {
  LayoutDashboard, Briefcase, FileText, User,
  LogOut, Zap, Bell, ChevronRight, Users, PlusCircle, BarChart3
} from 'lucide-react'
import { cn } from '@/utils/cn'

interface SidebarProps {
  children: React.ReactNode
}

export function CandidateSidebar({ children }: SidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const links = [
    { to: '/candidate', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/candidate/jobs', icon: Briefcase, label: 'Browse Jobs' },
    { to: '/candidate/applications', icon: FileText, label: 'My Applications' },
    { to: '/candidate/profile', icon: User, label: 'Profile' },
  ]

  return <AppLayout user={user} links={links} onLogout={() => { logout(); navigate('/login') }}>
    {children}
  </AppLayout>
}

export function HrSidebar({ children }: SidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const links = [
    { to: '/hr', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/hr/jobs', icon: Briefcase, label: 'Jobs' },
    { to: '/hr/jobs/create', icon: PlusCircle, label: 'Post a Job' },
    { to: '/hr/applications', icon: Users, label: 'Applications' },
    { to: '/hr/profile', icon: User, label: 'Profile' },
  ]

  return <AppLayout user={user} links={links} onLogout={() => { logout(); navigate('/login') }}>
    {children}
  </AppLayout>
}

function AppLayout({ user, links, onLogout, children }: any) {
  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col shrink-0">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-glow">
              <Zap size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-xl text-gray-900">HireIQ</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {links.map(({ to, icon: Icon, label, end }: any) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-brand-500 text-white shadow-[0_2px_8px_rgba(104,85,255,0.3)]'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-600 text-sm">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 text-sm truncate">{user?.fullName}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

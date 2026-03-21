import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard, BookOpen, History, Shield, Play,
  Database, LogOut, ChevronRight
} from 'lucide-react'

const navItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'Overview', end: true },
  { path: '/admin/rules', icon: BookOpen, label: 'Rules Browser' },
  { path: '/admin/changes', icon: History, label: 'Change Log' },
  { path: '/admin/audit', icon: Shield, label: 'Audit Trail' },
  { path: '/admin/test', icon: Play, label: 'Test Runner' },
  { path: '/admin/database', icon: Database, label: 'Database Stats' },
]

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gcia-dark flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gcia-sidebar border-r border-gcia-border flex flex-col fixed h-full">
        {/* Header */}
        <div className="p-5 border-b border-gcia-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gcia-green flex items-center justify-center text-black font-bold text-sm">G</div>
            <div>
              <div className="font-semibold text-white text-sm">GCIA Admin</div>
              <div className="text-xs text-neutral-500">CRE v2.1</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map(({ path, icon: Icon, label, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-gcia-green/10 text-gcia-green'
                    : 'text-neutral-400 hover:text-white hover:bg-gcia-hover'
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {/* Active indicator */}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gcia-border">
          <div className="text-xs text-neutral-500 mb-2 truncate">{user?.email}</div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm text-neutral-400 hover:text-red-400 transition-colors w-full"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>

        {/* Back to Portal */}
        <div className="px-4 pb-4">
          <a
            href="/"
            className="flex items-center gap-2 text-xs text-neutral-500 hover:text-gcia-green transition-colors"
          >
            <ChevronRight size={14} className="rotate-180" />
            Back to Developer Portal
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 min-h-screen">
        <Outlet />
      </main>
    </div>
  )
}

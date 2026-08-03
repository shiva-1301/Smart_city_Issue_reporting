import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function AppNav() {
  const { user, logout } = useAuth()
  const location = useLocation()

  function getLinkClass(path) {
    const isActive = location.pathname === path
    return `rounded-full border px-4 py-2 text-sm font-medium transition ${
      isActive
        ? 'border-cyan-400 bg-cyan-400/10 text-cyan-300'
        : 'border-white/10 text-slate-200 hover:border-cyan-400/40 hover:text-cyan-300'
    }`
  }

  return (
    <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200 sm:flex-row sm:items-center sm:justify-between shadow-glow backdrop-blur-xl">
      <div>
        <div className="flex items-center gap-2">
          <p className="font-semibold text-white">Smart Civic Issue Reporting System</p>
          {user?.role ? (
            <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 text-xs font-medium text-cyan-300 border border-cyan-400/30">
              {user.role}
            </span>
          ) : null}
        </div>
        <p className="text-slate-400 text-xs mt-0.5">Signed in as <span className="text-slate-200">{user?.name}</span> ({user?.email})</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link className={getLinkClass('/')} to="/">
          Home
        </Link>
        <Link className={getLinkClass('/complaints')} to="/complaints">
          Complaints
        </Link>
        <Link className={getLinkClass('/complaints/new')} to="/complaints/new">
          + New Complaint
        </Link>
        {user?.role === 'Admin' ? (
          <Link className={getLinkClass('/admin')} to="/admin">
            Admin Dashboard
          </Link>
        ) : null}
        <button
          className="rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 px-4 py-2 font-medium text-sm transition hover:bg-rose-500/30"
          type="button"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </div>
  )
}
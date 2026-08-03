import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function AdminRoute({ children }) {
  const { authReady, user } = useAuth()

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">
        Loading...
      </div>
    )
  }

  if (user?.role !== 'Admin') {
    return <Navigate to="/complaints" replace />
  }

  return children
}
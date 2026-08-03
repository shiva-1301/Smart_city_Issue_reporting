import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteComplaint, fetchComplaint } from '../services/complaints.js'
import { useAuth } from '../context/AuthContext.jsx'
import { UpvoteButton } from '../components/UpvoteButton.jsx'

export function ComplaintDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadComplaint() {
      try {
        const data = await fetchComplaint(id)
        if (mounted) setComplaint(data)
      } catch (requestError) {
        if (mounted) setError(requestError.response?.data?.message || requestError.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadComplaint()

    return () => {
      mounted = false
    }
  }, [id])

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return
    setDeleting(true)
    try {
      await deleteComplaint(id)
      navigate('/complaints')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
      setDeleting(false)
    }
  }

  function handleUpvoteUpdate(updatedComplaint) {
    setComplaint((current) => ({ ...current, ...updatedComplaint }))
  }

  const isOwnerOrAdmin = user && complaint && (complaint.createdBy?._id === user.id || complaint.createdBy === user.id || user.role === 'Admin')

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 text-white shadow-glow backdrop-blur-xl sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link className="inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200" to="/complaints">
          ← Back to complaints
        </Link>
        <div className="flex items-center gap-3">
          {complaint ? (
            <UpvoteButton complaint={complaint} onUpvoteChange={handleUpvoteUpdate} />
          ) : null}
          {isOwnerOrAdmin && complaint ? (
            <>
              <Link
                to={`/complaints/${complaint._id}/edit`}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
              >
                Edit Complaint
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </>
          ) : null}
        </div>
      </div>

      {loading ? <p className="text-slate-300">Loading complaint details...</p> : null}
      {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-rose-200">{error}</p> : null}

      {complaint ? (
        <article className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">{complaint.title}</h2>
              <p className="mt-1 text-sm text-slate-400">
                Submitted on {new Date(complaint.createdAt).toLocaleDateString()} at {new Date(complaint.createdAt).toLocaleTimeString()}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                {complaint.category}
              </span>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                {complaint.status}
              </span>
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                Priority: {complaint.priority}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">Description</h3>
            <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 space-y-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">Location Details</h3>
              <p className="text-sm text-slate-300"><span className="text-slate-400">Address:</span> {complaint.address || 'Not provided'}</p>
              <p className="text-sm text-slate-300"><span className="text-slate-400">Latitude:</span> {complaint.latitude ?? 'N/A'}</p>
              <p className="text-sm text-slate-300"><span className="text-slate-400">Longitude:</span> {complaint.longitude ?? 'N/A'}</p>
              {complaint.latitude && complaint.longitude ? (
                <a
                  href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-xs font-medium text-cyan-300 underline hover:text-cyan-200"
                >
                  View on Google Maps ↗
                </a>
              ) : null}
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 space-y-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">Reporter & Admin Remarks</h3>
              <p className="text-sm text-slate-300"><span className="text-slate-400">Reported By:</span> {complaint.createdBy?.name || 'Unknown'}</p>
              <p className="text-sm text-slate-300"><span className="text-slate-400">Contact Email:</span> {complaint.createdBy?.email || 'N/A'}</p>
              <p className="text-sm text-slate-300"><span className="text-slate-400">Contact Phone:</span> {complaint.createdBy?.phone || 'N/A'}</p>
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-sm font-medium text-slate-300">Admin Remarks:</p>
                <p className="text-sm text-slate-400 mt-1 italic">{complaint.remarks || 'No admin remarks recorded yet.'}</p>
              </div>
            </div>
          </div>

          {Array.isArray(complaint.images) && complaint.images.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">Attached Evidence Images</h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {complaint.images.map((imageUrl, idx) => (
                  <a key={imageUrl} href={imageUrl} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl border border-white/10 bg-slate-950">
                    <img src={imageUrl} alt={`Attachment ${idx + 1}`} className="h-40 w-full object-cover transition group-hover:scale-105" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </article>
      ) : null}
    </section>
  )
}
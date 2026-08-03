import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteComplaint, fetchComplaints } from '../services/complaints.js'
import { UpvoteButton } from '../components/UpvoteButton.jsx'

export function ComplaintsPage({ refreshKey }) {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadComplaints() {
      setLoading(true)
      setError('')

      try {
        const complaintList = await fetchComplaints()
        if (mounted) setComplaints(complaintList)
      } catch (requestError) {
        if (mounted) setError(requestError.response?.data?.message || requestError.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadComplaints()

    return () => {
      mounted = false
    }
  }, [refreshKey])

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return
    setDeletingId(id)
    setError('')
    try {
      await deleteComplaint(id)
      const nextComplaints = await fetchComplaints()
      setComplaints(nextComplaints)
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
    } finally {
      setDeletingId('')
    }
  }

  function handleUpvoteUpdate(updatedComplaint) {
    setComplaints((current) =>
      current.map((c) => (c._id === updatedComplaint._id ? { ...c, ...updatedComplaint } : c))
    )
  }

  return (
    <section className="space-y-6 rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 text-white shadow-glow backdrop-blur-xl sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Complaints Registry</h2>
          <p className="text-sm text-slate-400">View, track, upvote, create, edit, and manage civic complaints.</p>
        </div>
        <Link className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300" to="/complaints/new">
          + New Complaint
        </Link>
      </div>

      {loading ? <p className="text-slate-300">Loading complaints queue...</p> : null}
      {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-rose-200">{error}</p> : null}

      {!loading && !error && complaints.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/10 p-12 text-center">
          <p className="text-slate-400 text-lg">No complaints found.</p>
          <p className="text-slate-500 text-sm mt-1">Be the first to submit a civic issue report!</p>
          <Link className="inline-block mt-4 rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950" to="/complaints/new">
            Submit New Complaint
          </Link>
        </div>
      ) : null}

      {!loading && !error && complaints.length > 0 ? (
        <div className="grid gap-4">
          {complaints.map((complaint) => (
            <article key={complaint._id} className="rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:border-white/20">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{complaint.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 font-medium text-cyan-300 border border-cyan-400/30">
                      {complaint.category}
                    </span>
                    <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-medium text-emerald-300 border border-emerald-400/30">
                      {complaint.status}
                    </span>
                    <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 font-medium text-amber-300 border border-amber-400/30">
                      {complaint.priority} priority
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Location: {complaint.address || `${complaint.latitude ?? 'N/A'}, ${complaint.longitude ?? 'N/A'}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <UpvoteButton complaint={complaint} onUpvoteChange={handleUpvoteUpdate} />
                  <Link className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium hover:border-cyan-400/40 hover:text-cyan-300" to={`/complaints/${complaint._id}`}>
                    View Details
                  </Link>
                  <Link className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium hover:border-cyan-400/40 hover:text-cyan-300" to={`/complaints/${complaint._id}/edit`}>
                    Edit
                  </Link>
                  <button
                    className="rounded-full border border-rose-400/30 bg-rose-400/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-400/20 disabled:opacity-50"
                    type="button"
                    disabled={deletingId === complaint._id}
                    onClick={() => handleDelete(complaint._id)}
                  >
                    {deletingId === complaint._id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
              {Array.isArray(complaint.images) && complaint.images.length > 0 ? (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {complaint.images.slice(0, 3).map((imageUrl, idx) => (
                    <img key={imageUrl} src={imageUrl} alt={`Complaint thumbnail ${idx + 1}`} className="h-20 w-full rounded-2xl object-cover" />
                  ))}
                </div>
              ) : null}
              <p className="mt-3 text-sm text-slate-300 line-clamp-2">{complaint.description}</p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  )
}
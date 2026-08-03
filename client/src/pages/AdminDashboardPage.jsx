import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DashboardCard } from '../components/DashboardCard.jsx'
import { fetchComplaintStats, fetchFilteredComplaints, updateComplaintStatus } from '../services/complaints.js'
import { UpvoteButton } from '../components/UpvoteButton.jsx'

const statusOptions = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Rejected']
const categoryOptions = ['All', 'Roads', 'Sanitation', 'Water', 'Electricity', 'Other']

export function AdminDashboardPage() {
  const [statistics, setStatistics] = useState({ total: 0, submitted: 0, assigned: 0, inProgress: 0, resolved: 0, rejected: 0 })
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [savingId, setSavingId] = useState('')
  const [remarksById, setRemarksById] = useState({})
  const [statusById, setStatusById] = useState({})

  const filters = useMemo(() => ({
    search,
    status: statusFilter,
    category: categoryFilter
  }), [search, statusFilter, categoryFilter])

  useEffect(() => {
    let mounted = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const [stats, list] = await Promise.all([
          fetchComplaintStats(),
          fetchFilteredComplaints(filters)
        ])

        if (mounted) {
          setStatistics(stats)
          setComplaints(list)
          setRemarksById(Object.fromEntries(list.map((complaint) => [complaint._id, complaint.remarks || ''])))
          setStatusById(Object.fromEntries(list.map((complaint) => [complaint._id, complaint.status || 'Submitted'])))
        }
      } catch (requestError) {
        if (mounted) setError(requestError.response?.data?.message || requestError.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      mounted = false
    }
  }, [filters.search, filters.status, filters.category])

  async function handleStatusSave(id) {
    setSavingId(id)
    try {
      await updateComplaintStatus(id, { status: statusById[id], remarks: remarksById[id] })
      const [stats, list] = await Promise.all([
        fetchComplaintStats(),
        fetchFilteredComplaints(filters)
      ])
      setStatistics(stats)
      setComplaints(list)
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
    } finally {
      setSavingId('')
    }
  }

  function handleUpvoteUpdate(updatedComplaint) {
    setComplaints((current) =>
      current.map((c) => (c._id === updatedComplaint._id ? { ...c, ...updatedComplaint } : c))
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300">Admin dashboard</p>
              <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Complaint management overview</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">Search complaints, filter the live queue, review details, and update workflow status and remarks from one place.</p>
            </div>
            <Link className="inline-flex rounded-full bg-cyan-400 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-300" to="/complaints">
              View complaints
            </Link>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          <DashboardCard label="Total" value={statistics.total} tone="slate" />
          <DashboardCard label="Submitted" value={statistics.submitted} tone="amber" />
          <DashboardCard label="Assigned" value={statistics.assigned} tone="cyan" />
          <DashboardCard label="In Progress" value={statistics.inProgress} tone="emerald" />
          <DashboardCard label="Resolved" value={statistics.resolved} tone="emerald" />
          <DashboardCard label="Rejected" value={statistics.rejected} tone="rose" />
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-glow backdrop-blur-xl sm:p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Search by title</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search complaints" className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Filter by status</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
                <option value="">All</option>
                {statusOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Filter by category</span>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
                {categoryOptions.map((option) => (
                  <option key={option} value={option === 'All' ? '' : option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {loading ? <p className="text-slate-300">Loading dashboard...</p> : null}
        {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-rose-200">{error}</p> : null}

        {!loading && !error ? (
          <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/80 shadow-glow backdrop-blur-xl">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Complaint</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Upvotes</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Created By</th>
                    <th className="px-6 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {complaints.map((complaint) => (
                    <tr key={complaint._id} className="align-top">
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <p className="font-semibold text-white">{complaint.title}</p>
                          <p className="max-w-xl text-slate-400 line-clamp-2">{complaint.description}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">{complaint.category}</td>
                      <td className="px-6 py-4">
                        <UpvoteButton complaint={complaint} onUpvoteChange={handleUpvoteUpdate} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-3">
                          <select
                            value={statusById[complaint._id] || complaint.status}
                            onChange={(event) => setStatusById((current) => ({ ...current, [complaint._id]: event.target.value }))}
                            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2 text-white"
                          >
                            {statusOptions.map((option) => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                          <textarea
                            rows="3"
                            value={remarksById[complaint._id] || ''}
                            onChange={(event) => setRemarksById((current) => ({ ...current, [complaint._id]: event.target.value }))}
                            placeholder="Admin remarks"
                            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2 text-white"
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1 text-slate-300">
                          <p>{complaint.createdBy?.name || 'Unknown'}</p>
                          <p className="text-xs text-slate-500">{complaint.createdBy?.email || ''}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-2">
                          <Link className="rounded-full border border-white/10 px-3 py-2 text-center text-sm" to={`/complaints/${complaint._id}`}>
                            Details
                          </Link>
                          <Link className="rounded-full border border-white/10 px-3 py-2 text-center text-sm" to={`/complaints/${complaint._id}/edit`}>
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={savingId === complaint._id}
                            onClick={() => handleStatusSave(complaint._id)}
                            className="rounded-full bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
                          >
                            {savingId === complaint._id ? 'Saving...' : 'Save status'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  )
}
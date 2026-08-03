import { useMemo } from 'react'

const categories = ['Roads', 'Sanitation', 'Water', 'Electricity', 'Other']
const priorities = ['Low', 'Medium', 'High']
const workflowStatuses = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Rejected']

export function ComplaintForm({
  formData,
  onChange,
  onSubmit,
  submitLabel,
  loading,
  errors,
  imagePreviews = [],
  onImagesChange,
  onGetCurrentLocation,
  canEditStatus = true,
  showLocation = true,
  showImages = true,
  showRemarks = true
}) {
  const categoryOptions = useMemo(() => categories, [])
  const priorityOptions = useMemo(() => priorities, [])
  const statusOptions = useMemo(() => workflowStatuses, [])

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <Field label="Title" name="title" value={formData.title} onChange={onChange} error={errors.title} />
      <Field label="Description" name="description" value={formData.description} onChange={onChange} error={errors.description} textarea />

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-200">Category</span>
        <select name="category" value={formData.category} onChange={onChange} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white">
          <option value="">Select category</option>
          {categoryOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.category ? <span className="mt-2 block text-sm text-rose-300">{errors.category}</span> : null}
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-200">Priority</span>
        <select name="priority" value={formData.priority} onChange={onChange} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white">
          {priorityOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      {showLocation ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Latitude" name="latitude" value={formData.latitude} onChange={onChange} error={errors.latitude} />
          <Field label="Longitude" name="longitude" value={formData.longitude} onChange={onChange} error={errors.longitude} />
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-200">Address</span>
            <input name="address" value={formData.address} onChange={onChange} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" />
          </label>
        </div>
      ) : null}

      {showLocation && onGetCurrentLocation ? (
        <button type="button" className="rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 font-semibold text-cyan-200 transition hover:bg-cyan-400/15" onClick={onGetCurrentLocation}>
          Get Current Location
        </button>
      ) : null}

      {showImages ? (
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Images</span>
          <input type="file" accept="image/*" multiple onChange={onImagesChange} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" />
          {imagePreviews.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {imagePreviews.map((preview) => (
                <img key={preview} src={preview} alt="Complaint preview" className="h-28 w-full rounded-2xl object-cover" />
              ))}
            </div>
          ) : null}
        </label>
      ) : null}

      {showRemarks ? (
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Remarks</span>
          <textarea name="remarks" value={formData.remarks} onChange={onChange} rows="4" className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" />
        </label>
      ) : null}

      {canEditStatus ? (
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-200">Status</span>
          <select name="status" value={formData.status} onChange={onChange} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white">
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <button className="rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-70" type="submit" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}

function Field({ label, name, value, onChange, error, textarea = false }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-200">{label}</span>
      {textarea ? (
        <textarea name={name} value={value} onChange={onChange} rows="5" className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" />
      ) : (
        <input name={name} value={value} onChange={onChange} className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white" />
      )}
      {error ? <span className="mt-2 block text-sm text-rose-300">{error}</span> : null}
    </label>
  )
}
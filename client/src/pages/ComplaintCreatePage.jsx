import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ComplaintForm } from '../components/ComplaintForm.jsx'
import { createComplaint } from '../services/complaints.js'
import { buildComplaintFormData } from '../services/complaintFormData.js'

const initialState = {
  title: '',
  description: '',
  category: '',
  latitude: '',
  longitude: '',
  address: '',
  status: 'Submitted',
  priority: 'Medium',
  remarks: ''
}

export function ComplaintCreatePage({ onSaved }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState(initialState)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])

  const canEditStatus = false

  const baseLocationSupported = useMemo(() => Boolean(navigator.geolocation), [])

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  function handleImageChange(event) {
    const files = Array.from(event.target.files || [])
    setSelectedFiles(files)
    setImagePreviews(files.map((file) => URL.createObjectURL(file)))
  }

  function handleCurrentLocation() {
    if (!baseLocationSupported) {
      setError('Geolocation is not supported in this browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((current) => ({
          ...current,
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude)
        }))
      },
      () => setError('Unable to get current location')
    )
  }

  function validate() {
    const nextErrors = {}

    if (!formData.title.trim()) nextErrors.title = 'Title is required'
    if (!formData.description.trim()) nextErrors.description = 'Description is required'
    if (!formData.category.trim()) nextErrors.category = 'Category is required'
    if (formData.latitude && Number.isNaN(Number(formData.latitude))) nextErrors.latitude = 'Latitude must be a number'
    if (formData.longitude && Number.isNaN(Number(formData.longitude))) nextErrors.longitude = 'Longitude must be a number'

    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setError('')

    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    try {
      const payload = buildComplaintFormData(formData, selectedFiles)
      await createComplaint(payload)
      onSaved?.()
      navigate('/complaints')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 text-white shadow-glow backdrop-blur-xl sm:p-8">
      <h2 className="text-2xl font-semibold">Create Complaint</h2>
      <p className="mt-2 text-sm text-slate-400">Submit a civic issue for tracking.</p>
      <div className="mt-6">
        <ComplaintForm
          formData={formData}
          onChange={handleChange}
          onSubmit={handleSubmit}
          submitLabel="Create Complaint"
          loading={loading}
          errors={errors}
          onImagesChange={handleImageChange}
          imagePreviews={imagePreviews}
          onGetCurrentLocation={handleCurrentLocation}
          canEditStatus={canEditStatus}
          showRemarks={false}
        />
        {error ? <p className="mt-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-rose-200">{error}</p> : null}
      </div>
    </section>
  )
}
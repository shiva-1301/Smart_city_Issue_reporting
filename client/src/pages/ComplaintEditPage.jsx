import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ComplaintForm } from '../components/ComplaintForm.jsx'
import { fetchComplaint, updateComplaint, updateComplaintStatus } from '../services/complaints.js'
import { buildComplaintFormData } from '../services/complaintFormData.js'
import { useAuth } from '../context/AuthContext.jsx'

export function ComplaintEditPage({ onSaved }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [formData, setFormData] = useState({ title: '', description: '', category: '', status: 'Submitted', priority: 'Medium' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [existingImages, setExistingImages] = useState([])

  useEffect(() => {
    let mounted = true

    async function loadComplaint() {
      try {
        const data = await fetchComplaint(id)
        if (mounted) {
          setFormData({
            title: data.title || '',
            description: data.description || '',
            category: data.category || '',
            latitude: data.latitude ?? '',
            longitude: data.longitude ?? '',
            address: data.address || '',
            status: data.status || 'Submitted',
            priority: data.priority || 'Medium',
            remarks: data.remarks || ''
          })
          setExistingImages(data.images || [])
        }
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
    navigator.geolocation?.getCurrentPosition(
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
    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setError('')

    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      if (user?.role === 'Admin') {
        await updateComplaintStatus(id, {
          status: formData.status,
          remarks: formData.remarks
        })
      } else {
        const editableData = (({ status, remarks, ...rest }) => rest)(formData)
        const payload = buildComplaintFormData(editableData, selectedFiles)
        await updateComplaint(id, payload)
      }

      onSaved?.()
      navigate('/complaints')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 text-white">Loading complaint...</section>
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 text-white shadow-glow backdrop-blur-xl sm:p-8">
      <h2 className="text-2xl font-semibold">Edit Complaint</h2>
      <div className="mt-6">
        {existingImages.length > 0 ? (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {existingImages.map((imageUrl) => (
              <img key={imageUrl} src={imageUrl} alt="Existing complaint" className="h-28 w-full rounded-2xl object-cover" />
            ))}
          </div>
        ) : null}
        <ComplaintForm
          formData={formData}
          onChange={handleChange}
          onSubmit={handleSubmit}
          submitLabel="Update Complaint"
          loading={saving}
          errors={errors}
          onImagesChange={handleImageChange}
          imagePreviews={imagePreviews}
          onGetCurrentLocation={handleCurrentLocation}
          canEditStatus={user?.role === 'Admin'}
          showRemarks={user?.role === 'Admin'}
        />
        {error ? <p className="mt-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-rose-200">{error}</p> : null}
      </div>
    </section>
  )
}
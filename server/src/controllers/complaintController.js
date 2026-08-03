import {
  addUpvote,
  createComplaint,
  deleteComplaint,
  getComplaintById,
  getComplaintStatistics,
  getComplaints,
  removeUpvote,
  updateComplaint,
  updateComplaintStatus
} from '../services/complaintService.js'

function sendError(response, error) {
  return response.status(error.statusCode || 500).json({ message: error.message || 'Complaint request failed' })
}

export async function create(request, response) {
  const { title, description, category, priority, latitude, longitude, address } = request.body
  const images = (request.files || []).map((file) => `/uploads/complaints/${file.filename}`)

  if (!title?.trim() || !description?.trim() || !category?.trim()) {
    return response.status(400).json({ message: 'Title, description, and category are required' })
  }

  try {
    const complaint = await createComplaint(request.user._id, {
      title,
      description,
      category,
      priority,
      latitude,
      longitude,
      address,
      images
    })
    return response.status(201).json({ complaint })
  } catch (error) {
    return sendError(response, error)
  }
}

export async function list(_request, response) {
  try {
    const complaints = await getComplaints(_request.query)
    return response.json({ complaints })
  } catch (error) {
    return sendError(response, error)
  }
}

export async function statistics(_request, response) {
  try {
    const statistics = await getComplaintStatistics()
    return response.json({ statistics })
  } catch (error) {
    return sendError(response, error)
  }
}

export async function details(request, response) {
  try {
    const complaint = await getComplaintById(request.params.id)
    return response.json({ complaint })
  } catch (error) {
    return sendError(response, error)
  }
}

export async function update(request, response) {
  try {
    const images = (request.files || []).map((file) => `/uploads/complaints/${file.filename}`)
    const complaint = await updateComplaint(request.params.id, request.user._id, request.user.role, {
      ...request.body,
      images
    })
    return response.json({ complaint })
  } catch (error) {
    return sendError(response, error)
  }
}

export async function updateStatus(request, response) {
  try {
    const complaint = await updateComplaintStatus(request.params.id, request.user._id, request.body, request.user.role)
    return response.json({ complaint })
  } catch (error) {
    return sendError(response, error)
  }
}

export async function remove(request, response) {
  try {
    const result = await deleteComplaint(request.params.id, request.user._id, request.user.role)
    return response.json(result)
  } catch (error) {
    return sendError(response, error)
  }
}

export async function upvote(request, response) {
  try {
    const complaint = await addUpvote(request.params.id, request.user._id)
    return response.json({
      complaint,
      upvoteCount: complaint.upvotes?.length || 0,
      isUpvoted: true
    })
  } catch (error) {
    return sendError(response, error)
  }
}

export async function removeUpvoteHandler(request, response) {
  try {
    const complaint = await removeUpvote(request.params.id, request.user._id)
    return response.json({
      complaint,
      upvoteCount: complaint.upvotes?.length || 0,
      isUpvoted: false
    })
  } catch (error) {
    return sendError(response, error)
  }
}
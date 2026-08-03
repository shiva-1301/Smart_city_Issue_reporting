import mongoose from 'mongoose'
import Complaint from '../models/Complaint.js'

function notFoundError(message = 'Complaint not found') {
  const error = new Error(message)
  error.statusCode = 404
  return error
}

function forbiddenError(message = 'Not authorized for this complaint') {
  const error = new Error(message)
  error.statusCode = 403
  return error
}

function normalizeComplaintInput(payload) {
  return {
    title: payload.title?.trim(),
    description: payload.description?.trim(),
    category: payload.category?.trim(),
    latitude: payload.latitude === '' || payload.latitude === undefined ? undefined : Number(payload.latitude),
    longitude: payload.longitude === '' || payload.longitude === undefined ? undefined : Number(payload.longitude),
    address: payload.address?.trim(),
    status: payload.status?.trim(),
    priority: payload.priority?.trim(),
    remarks: payload.remarks?.trim()
  }
}

function normalizeImages(images = []) {
  if (!Array.isArray(images)) {
    return []
  }

  return images.filter(Boolean)
}

function mergeComplaintFields(complaint, complaintData) {
  const numericFields = ['latitude', 'longitude']

  Object.entries(complaintData).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return
    }

    if (numericFields.includes(key)) {
      if (!Number.isNaN(value)) {
        complaint[key] = value
      }
      return
    }

    complaint[key] = value
  })
}

function canManageStatus(user) {
  return user?.role === 'Admin'
}

function buildComplaintFilter({ search, status, category, createdBy }) {
  const filter = {}

  if (search?.trim()) {
    filter.title = { $regex: search.trim(), $options: 'i' }
  }

  if (status?.trim()) {
    filter.status = status.trim()
  }

  if (category?.trim()) {
    filter.category = category.trim()
  }

  if (createdBy?.trim()) {
    filter.createdBy = createdBy.trim()
  }

  return filter
}

export async function createComplaint(userId, payload) {
  const complaintData = normalizeComplaintInput(payload)

  return Complaint.create({
    title: complaintData.title,
    description: complaintData.description,
    category: complaintData.category,
    latitude: complaintData.latitude,
    longitude: complaintData.longitude,
    address: complaintData.address,
    images: normalizeImages(payload.images),
    createdBy: userId
  })
}

export async function getComplaints(query = {}) {
  return Complaint.find(buildComplaintFilter(query))
    .populate('createdBy', 'name email phone role')
    .sort({ createdAt: -1 })
}

export async function getComplaintStatistics() {
  const baseStats = {
    total: 0,
    submitted: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0
  }

  const aggregation = await Complaint.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        submitted: { $sum: { $cond: [{ $eq: ['$status', 'Submitted'] }, 1, 0] } },
        assigned: { $sum: { $cond: [{ $eq: ['$status', 'Assigned'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } }
      }
    }
  ])

  return aggregation[0] ? { ...baseStats, ...aggregation[0] } : baseStats
}

export async function getComplaintById(complaintId) {
  if (!mongoose.isValidObjectId(complaintId)) {
    throw notFoundError()
  }

  const complaint = await Complaint.findById(complaintId).populate('createdBy', 'name email phone role')

  if (!complaint) {
    throw notFoundError()
  }

  return complaint
}

export async function updateComplaint(complaintId, userId, userRole, payload) {
  const complaint = await Complaint.findById(complaintId)

  if (!complaint) {
    throw notFoundError()
  }

  if (complaint.createdBy.toString() !== userId.toString()) {
    throw forbiddenError()
  }

  const complaintData = normalizeComplaintInput(payload)

  if (userRole !== 'Admin' && (payload.status !== undefined || payload.remarks !== undefined)) {
    throw forbiddenError('Only admins can update complaint status and remarks')
  }

  mergeComplaintFields(complaint, complaintData)

  if (payload.images !== undefined) {
    complaint.images = normalizeImages(payload.images)
  }

  if (userRole === 'Admin') {
    if (complaintData.status) {
      complaint.status = complaintData.status
    }

    if (typeof complaintData.remarks === 'string') {
      complaint.remarks = complaintData.remarks
    }
  }

  await complaint.save()

  return complaint.populate('createdBy', 'name email phone role')
}

export async function updateComplaintStatus(complaintId, userId, payload, userRole) {
  if (!canManageStatus({ role: userRole })) {
    const error = new Error('Only admins can update complaint status and remarks')
    error.statusCode = 403
    throw error
  }

  const complaint = await Complaint.findById(complaintId)

  if (!complaint) {
    throw notFoundError()
  }

  const { status, remarks } = normalizeComplaintInput(payload)

  if (status) {
    complaint.status = status
  }

  if (typeof remarks === 'string') {
    complaint.remarks = remarks
  }

  await complaint.save()

  return complaint.populate('createdBy', 'name email phone role')
}

export async function deleteComplaint(complaintId, userId, userRole) {
  const complaint = await Complaint.findById(complaintId)

  if (!complaint) {
    throw notFoundError()
  }

  if (userRole !== 'Admin' && complaint.createdBy.toString() !== userId.toString()) {
    throw forbiddenError()
  }

  await complaint.deleteOne()

  return { message: 'Complaint deleted successfully' }
}

export async function addUpvote(complaintId, userId) {
  if (!mongoose.isValidObjectId(complaintId)) {
    throw notFoundError()
  }

  const complaint = await Complaint.findByIdAndUpdate(
    complaintId,
    { $addToSet: { upvotes: userId } },
    { new: true }
  ).populate('createdBy', 'name email phone role')

  if (!complaint) {
    throw notFoundError()
  }

  return complaint
}

export async function removeUpvote(complaintId, userId) {
  if (!mongoose.isValidObjectId(complaintId)) {
    throw notFoundError()
  }

  const complaint = await Complaint.findByIdAndUpdate(
    complaintId,
    { $pull: { upvotes: userId } },
    { new: true }
  ).populate('createdBy', 'name email phone role')

  if (!complaint) {
    throw notFoundError()
  }

  return complaint
}
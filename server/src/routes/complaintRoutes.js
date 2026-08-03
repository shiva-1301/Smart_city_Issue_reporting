import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import { create, details, list, remove, removeUpvoteHandler, statistics, update, updateStatus, upvote } from '../controllers/complaintController.js'
import { protectRoute } from '../middleware/authMiddleware.js'

const router = Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const uploadDirectory = path.resolve(__dirname, '../../uploads/complaints')

const storage = multer.diskStorage({
	destination: (_request, _file, callback) => callback(null, uploadDirectory),
	filename: (_request, file, callback) => {
		const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`
		callback(null, uniqueName)
	}
})

const upload = multer({ storage })

router.use(protectRoute)

router.post('/', upload.array('images', 10), create)
router.get('/', list)
router.get('/dashboard/stats', statistics)
router.get('/:id', details)
router.put('/:id', upload.array('images', 10), update)
router.patch('/:id/status', updateStatus)
router.post('/:id/upvote', upvote)
router.delete('/:id/upvote', removeUpvoteHandler)
router.delete('/:id', remove)

export default router
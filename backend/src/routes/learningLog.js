import express from 'express'
import {
  createLearningSession,
  deleteLearningSession,
  getLearningDashboard,
  getWeeklyReview,
  upsertWeeklyReview,
} from '../controllers/learningLogController.js'

const router = express.Router()

router.get('/dashboard', getLearningDashboard)
router.post('/sessions', createLearningSession)
router.delete('/sessions/:id', deleteLearningSession)
router.get('/weekly-review', getWeeklyReview)
router.put('/weekly-review', upsertWeeklyReview)

export default router

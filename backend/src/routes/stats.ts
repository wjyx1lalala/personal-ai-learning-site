import express from 'express'
import { getStats } from '../controllers/statsController.js'

const router = express.Router()

// 获取学习统计
router.get('/', getStats)

export default router

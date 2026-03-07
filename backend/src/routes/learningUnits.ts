import express from 'express'
import {
  getLearningTree,
  getLearningUnit,
  updateLearningUnitStatus,
  updateLearningUnitSummary,
  addLearningResource,
  deleteLearningResource,
} from '../controllers/learningUnitsController.js'

const router = express.Router()

// 获取完整学习树
router.get('/tree', getLearningTree)

// 获取单个学习单元详情
router.get('/:id', getLearningUnit)

// 更新学习单元状态和优先级
router.patch('/:id/status', updateLearningUnitStatus)

// 更新学习单元总结
router.patch('/:id/summary', updateLearningUnitSummary)

// 添加学习资源
router.post('/:id/resources', addLearningResource)

// 删除学习资源
router.delete('/:id/resources/:resourceId', deleteLearningResource)

export default router

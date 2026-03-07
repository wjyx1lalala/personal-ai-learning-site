import * as learningUnitsModel from '../models/learningUnitsModel.js'
import type { ExpressRequest, ExpressResponse } from '../types/index.js'
import type { LearningUnitStatus, LearningUnitPriority, LearningResource } from '../types/index.js'

export function getLearningTree(_req: ExpressRequest, res: ExpressResponse): void {
  try {
    const tree = learningUnitsModel.getAllLearningUnits()
    res.json(tree)
  } catch (error) {
    console.error('获取学习树失败:', error)
    res.status(500).json({ error: '获取学习树失败' })
  }
}

export function getLearningUnit(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { id } = req.params
    const unit = learningUnitsModel.getLearningUnitById(id)
    if (!unit) {
      res.status(404).json({ error: '学习单元不存在' })
      return
    }
    res.json(unit)
  } catch (error) {
    console.error('获取学习单元失败:', error)
    res.status(500).json({ error: '获取学习单元失败' })
  }
}

export function updateLearningUnitStatus(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { id } = req.params
    const { status, priority, progressPercent } = req.body

    if (!status || !['not_started', 'in_progress', 'completed'].includes(status)) {
      res.status(400).json({ error: '无效的状态值' })
      return
    }

    if (priority && !['high', 'normal', 'low'].includes(priority)) {
      res.status(400).json({ error: '无效的优先级值' })
      return
    }

    const success = learningUnitsModel.updateLearningUnitStatus(
      id,
      status as LearningUnitStatus,
      (priority || 'normal') as LearningUnitPriority,
      progressPercent
    )

    if (!success) {
      res.status(404).json({ error: '学习单元不存在' })
      return
    }

    res.json({ success: true })
  } catch (error) {
    console.error('更新学习单元状态失败:', error)
    res.status(500).json({ error: '更新学习单元状态失败' })
  }
}

export function updateLearningUnitSummary(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { id } = req.params
    const { summary } = req.body

    const success = learningUnitsModel.updateLearningUnitSummary(id, summary)

    if (!success) {
      res.status(404).json({ error: '学习单元不存在' })
      return
    }

    res.json({ success: true })
  } catch (error) {
    console.error('更新学习单元总结失败:', error)
    res.status(500).json({ error: '更新学习单元总结失败' })
  }
}

export function addLearningResource(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { id } = req.params
    const resource = req.body

    if (!resource.title || !resource.type) {
      res.status(400).json({ error: '资源标题和类型为必填项' })
      return
    }

    const newResource = learningUnitsModel.addResource(id, resource as Omit<LearningResource, 'id' | 'unit_id' | 'created_at'>)
    res.json(newResource)
  } catch (error) {
    console.error('添加学习资源失败:', error)
    res.status(500).json({ error: '添加学习资源失败' })
  }
}

export function deleteLearningResource(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { resourceId } = req.params

    const success = learningUnitsModel.deleteResource(resourceId)

    if (!success) {
      res.status(404).json({ error: '学习资源不存在' })
      return
    }

    res.json({ success: true })
  } catch (error) {
    console.error('删除学习资源失败:', error)
    res.status(500).json({ error: '删除学习资源失败' })
  }
}

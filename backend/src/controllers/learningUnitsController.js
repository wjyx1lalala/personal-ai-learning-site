import * as learningUnitsModel from '../models/learningUnitsModel.js'

export function getLearningTree(req, res) {
  try {
    const tree = learningUnitsModel.getAllLearningUnits()
    res.json(tree)
  } catch (error) {
    console.error('获取学习树失败:', error)
    res.status(500).json({ error: '获取学习树失败' })
  }
}

export function getLearningUnit(req, res) {
  try {
    const { id } = req.params
    const unit = learningUnitsModel.getLearningUnitById(id)
    if (!unit) {
      return res.status(404).json({ error: '学习单元不存在' })
    }
    res.json(unit)
  } catch (error) {
    console.error('获取学习单元失败:', error)
    res.status(500).json({ error: '获取学习单元失败' })
  }
}

export function updateLearningUnitStatus(req, res) {
  try {
    const { id } = req.params
    const { status, priority, progressPercent } = req.body

    if (!status || !['not_started', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ error: '无效的状态值' })
    }

    if (priority && !['high', 'normal', 'low'].includes(priority)) {
      return res.status(400).json({ error: '无效的优先级值' })
    }

    const success = learningUnitsModel.updateLearningUnitStatus(
      id,
      status,
      priority || 'normal',
      progressPercent
    )

    if (!success) {
      return res.status(404).json({ error: '学习单元不存在' })
    }

    res.json({ success: true })
  } catch (error) {
    console.error('更新学习单元状态失败:', error)
    res.status(500).json({ error: '更新学习单元状态失败' })
  }
}

export function updateLearningUnitSummary(req, res) {
  try {
    const { id } = req.params
    const { summary } = req.body

    const success = learningUnitsModel.updateLearningUnitSummary(id, summary)

    if (!success) {
      return res.status(404).json({ error: '学习单元不存在' })
    }

    res.json({ success: true })
  } catch (error) {
    console.error('更新学习单元总结失败:', error)
    res.status(500).json({ error: '更新学习单元总结失败' })
  }
}

export function addLearningResource(req, res) {
  try {
    const { id } = req.params
    const resource = req.body

    if (!resource.title || !resource.type) {
      return res.status(400).json({ error: '资源标题和类型为必填项' })
    }

    const newResource = learningUnitsModel.addResource(id, resource)
    res.json(newResource)
  } catch (error) {
    console.error('添加学习资源失败:', error)
    res.status(500).json({ error: '添加学习资源失败' })
  }
}

export function deleteLearningResource(req, res) {
  try {
    const { id, resourceId } = req.params

    const success = learningUnitsModel.deleteResource(resourceId)

    if (!success) {
      return res.status(404).json({ error: '学习资源不存在' })
    }

    res.json({ success: true })
  } catch (error) {
    console.error('删除学习资源失败:', error)
    res.status(500).json({ error: '删除学习资源失败' })
  }
}

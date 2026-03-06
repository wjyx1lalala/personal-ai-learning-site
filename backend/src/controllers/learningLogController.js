import * as learningLogModel from '../models/learningLogModel.js'

export function getLearningDashboard(req, res) {
  try {
    const recentSessions = learningLogModel.getRecentSessions(20)
    const recentReviews = learningLogModel.getRecentWeeklyReviews(8)
    res.json({
      recentSessions,
      recentReviews,
    })
  } catch (error) {
    console.error('获取学习日志面板失败:', error)
    res.status(500).json({ error: '获取学习日志面板失败' })
  }
}

export function createLearningSession(req, res) {
  try {
    const { unitId, durationMinutes, note, studiedAt } = req.body

    if (!unitId || !durationMinutes || !studiedAt) {
      return res.status(400).json({ error: 'unitId、durationMinutes、studiedAt 为必填项' })
    }

    const session = learningLogModel.createSession({
      unitId,
      durationMinutes,
      note,
      studiedAt,
    })

    res.status(201).json(session)
  } catch (error) {
    console.error('创建学习记录失败:', error)
    res.status(500).json({ error: '创建学习记录失败' })
  }
}

export function deleteLearningSession(req, res) {
  try {
    const { id } = req.params
    const success = learningLogModel.deleteSession(id)

    if (!success) {
      return res.status(404).json({ error: '学习记录不存在' })
    }

    res.json({ success: true })
  } catch (error) {
    console.error('删除学习记录失败:', error)
    res.status(500).json({ error: '删除学习记录失败' })
  }
}

export function getWeeklyReview(req, res) {
  try {
    const { weekKey } = req.query

    if (!weekKey) {
      return res.status(400).json({ error: 'weekKey 不能为空' })
    }

    const review = learningLogModel.getWeeklyReview(weekKey)
    res.json(review || null)
  } catch (error) {
    console.error('获取每周回顾失败:', error)
    res.status(500).json({ error: '获取每周回顾失败' })
  }
}

export function upsertWeeklyReview(req, res) {
  try {
    const { weekKey, summaryMd, wins, blockers, nextFocus } = req.body

    if (!weekKey) {
      return res.status(400).json({ error: 'weekKey 不能为空' })
    }

    const review = learningLogModel.upsertWeeklyReview({
      weekKey,
      summaryMd,
      wins,
      blockers,
      nextFocus,
    })

    res.json(review)
  } catch (error) {
    console.error('保存每周回顾失败:', error)
    res.status(500).json({ error: '保存每周回顾失败' })
  }
}

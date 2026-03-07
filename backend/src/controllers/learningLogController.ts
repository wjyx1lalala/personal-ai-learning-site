import * as learningLogModel from '../models/learningLogModel.js'
import type { ExpressRequest, ExpressResponse } from '../types/index.js'

export function getLearningDashboard(_req: ExpressRequest, res: ExpressResponse): void {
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

export function createLearningSession(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { unitId, durationMinutes, note, studiedAt } = req.body

    if (!unitId || !durationMinutes || !studiedAt) {
      res.status(400).json({ error: 'unitId、durationMinutes、studiedAt 为必填项' })
      return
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

export function deleteLearningSession(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { id } = req.params
    const success = learningLogModel.deleteSession(id)

    if (!success) {
      res.status(404).json({ error: '学习记录不存在' })
      return
    }

    res.json({ success: true })
  } catch (error) {
    console.error('删除学习记录失败:', error)
    res.status(500).json({ error: '删除学习记录失败' })
  }
}

export function getWeeklyReview(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { weekKey } = req.query

    if (!weekKey || typeof weekKey !== 'string') {
      res.status(400).json({ error: 'weekKey 不能为空' })
      return
    }

    const review = learningLogModel.getWeeklyReview(weekKey)
    res.json(review || null)
  } catch (error) {
    console.error('获取每周回顾失败:', error)
    res.status(500).json({ error: '获取每周回顾失败' })
  }
}

export function upsertWeeklyReview(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { weekKey, summaryMd, wins, blockers, nextFocus } = req.body

    if (!weekKey) {
      res.status(400).json({ error: 'weekKey 不能为空' })
      return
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

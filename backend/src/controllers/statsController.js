import * as statsModel from '../models/statsModel.js'

export function getStats(req, res) {
  try {
    const stats = statsModel.getLearningStats()
    res.json(stats)
  } catch (error) {
    console.error('获取统计信息失败:', error)
    res.status(500).json({ error: '获取统计信息失败' })
  }
}

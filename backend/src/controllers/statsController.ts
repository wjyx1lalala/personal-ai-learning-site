import * as statsModel from '../models/statsModel.js'
import type { ExpressRequest, ExpressResponse } from '../types/index.js'

export function getStats(_req: ExpressRequest, res: ExpressResponse): void {
  try {
    const stats = statsModel.getLearningStats()
    res.json(stats)
  } catch (error) {
    console.error('获取统计信息失败:', error)
    res.status(500).json({ error: '获取统计信息失败' })
  }
}

import db from '../db/database.js'
import type { DatabaseRow } from '../types/index.js'

interface StatsResult {
  totalModules: number
  completedModules: number
  inProgressModules: number
  completionRate: string
  totalHours: {
    min: number
    max: number
  }
  completedHours: {
    min: number
    max: number
  }
  actualLoggedTime: {
    totalMinutes: number
    totalHours: string
    sessionCount: number
    thisWeekHours: string
  }
  statsByLevel: DatabaseRow[]
  statsByPriority: DatabaseRow[]
}

/**
 * 获取学习统计信息
 */
export function getLearningStats(): StatsResult {
  // 总模块数（只统计level='module'的）
  const totalModules = db.prepare(`
    SELECT COUNT(*) as count
    FROM learning_units
    WHERE level = 'module'
  `).get() as DatabaseRow

  // 已完成模块数
  const completedModules = db.prepare(`
    SELECT COUNT(*) as count
    FROM learning_units
    WHERE level = 'module' AND status = 'completed'
  `).get() as DatabaseRow

  // 进行中模块数
  const inProgressModules = db.prepare(`
    SELECT COUNT(*) as count
    FROM learning_units
    WHERE level = 'module' AND status = 'in_progress'
  `).get() as DatabaseRow

  // 总预计时长按最细粒度知识点统计，避免模块/子模块重复累计
  const totalHours = db.prepare(`
    SELECT 
      SUM(est_hours_max) as total_max,
      SUM(est_hours_min) as total_min
    FROM learning_units
    WHERE level = 'topic'
  `).get() as DatabaseRow

  // 已完成知识点预计时长
  const completedHours = db.prepare(`
    SELECT 
      SUM(est_hours_max) as total_max,
      SUM(est_hours_min) as total_min
    FROM learning_units
    WHERE level = 'topic' AND status = 'completed'
  `).get() as DatabaseRow

  // 实际学习时长
  const actualLoggedTime = db.prepare(`
    SELECT
      SUM(duration_minutes) AS total_minutes,
      COUNT(*) AS session_count
    FROM learning_sessions
  `).get() as DatabaseRow

  const thisWeekLoggedTime = db.prepare(`
    SELECT
      SUM(duration_minutes) AS total_minutes
    FROM learning_sessions
    WHERE date(studied_at) >= date('now', '-6 days')
  `).get() as DatabaseRow

  // 按级别统计
  const statsByLevel = db.prepare(`
    SELECT 
      level,
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress
    FROM learning_units
    GROUP BY level
  `).all() as DatabaseRow[]

  // 按优先级统计
  const statsByPriority = db.prepare(`
    SELECT 
      priority,
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM learning_units
    GROUP BY priority
  `).all() as DatabaseRow[]

  return {
    totalModules: (totalModules.count as number) || 0,
    completedModules: (completedModules.count as number) || 0,
    inProgressModules: (inProgressModules.count as number) || 0,
    completionRate:
      (totalModules.count as number) > 0
        ? (((completedModules.count as number) / (totalModules.count as number)) * 100).toFixed(1)
        : '0',
    totalHours: {
      min: (totalHours.total_min as number) || 0,
      max: (totalHours.total_max as number) || 0,
    },
    completedHours: {
      min: (completedHours.total_min as number) || 0,
      max: (completedHours.total_max as number) || 0,
    },
    actualLoggedTime: {
      totalMinutes: (actualLoggedTime.total_minutes as number) || 0,
      totalHours: (((actualLoggedTime.total_minutes as number) || 0) / 60).toFixed(1),
      sessionCount: (actualLoggedTime.session_count as number) || 0,
      thisWeekHours: (((thisWeekLoggedTime.total_minutes as number) || 0) / 60).toFixed(1),
    },
    statsByLevel,
    statsByPriority,
  }
}

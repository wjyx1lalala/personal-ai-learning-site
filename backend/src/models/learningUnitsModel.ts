import db from '../db/database.js'
import { v4 as uuidv4 } from 'uuid'
import type {
  LearningUnit,
  LearningUnitStatus,
  LearningUnitPriority,
  LearningResource,
  LearningSession,
  DatabaseRow,
} from '../types/index.js'

interface LearningUnitWithChildren extends LearningUnit {
  dependencies?: string[]
  children?: LearningUnitWithChildren[]
  resources?: LearningResource[]
  sessions?: LearningSession[]
  sessionStats?: {
    sessionCount: number
    totalMinutes: number
  }
}

/**
 * 获取所有学习单元（树形结构）
 */
export function getAllLearningUnits(): LearningUnitWithChildren[] {
  const units = db.prepare(`
    SELECT 
      id, parent_id, title, code, level, category, priority, status,
      est_hours_min, est_hours_max, description, user_summary_md,
      progress_percent, sort_order, created_at, updated_at
    FROM learning_units
    ORDER BY sort_order, code
  `).all() as DatabaseRow[]

  // 获取所有依赖关系
  const dependencies = db.prepare(`
    SELECT unit_id, depends_on_unit_id
    FROM learning_unit_dependencies
  `).all() as DatabaseRow[]

  // 构建依赖映射
  const depMap = new Map<string, string[]>()
  dependencies.forEach((dep) => {
    if (!depMap.has(dep.unit_id)) {
      depMap.set(dep.unit_id, [])
    }
    depMap.get(dep.unit_id)!.push(dep.depends_on_unit_id)
  })

  // 构建树形结构
  const unitMap = new Map<string, LearningUnitWithChildren>()
  const rootUnits: LearningUnitWithChildren[] = []

  units.forEach((unit) => {
    const unitWithExtras: LearningUnitWithChildren = {
      ...(unit as LearningUnit),
      dependencies: depMap.get(unit.id) || [],
      children: [],
    }
    unitMap.set(unit.id, unitWithExtras)
  })

  units.forEach((unit) => {
    const unitWithExtras = unitMap.get(unit.id)!
    if (unit.parent_id) {
      const parent = unitMap.get(unit.parent_id)
      if (parent) {
        parent.children!.push(unitWithExtras)
      }
    } else {
      rootUnits.push(unitWithExtras)
    }
  })

  return rootUnits
}

/**
 * 获取单个学习单元详情
 */
export function getLearningUnitById(id: string): LearningUnitWithChildren | null {
  const unit = db.prepare(`
    SELECT 
      id, parent_id, title, code, level, category, priority, status,
      est_hours_min, est_hours_max, description, user_summary_md,
      progress_percent, sort_order, created_at, updated_at
    FROM learning_units
    WHERE id = ?
  `).get(id) as DatabaseRow | undefined

  if (!unit) return null

  // 获取依赖关系
  const dependencies = db.prepare(`
    SELECT depends_on_unit_id
    FROM learning_unit_dependencies
    WHERE unit_id = ?
  `).all(id) as DatabaseRow[]

  // 获取学习资源
  const resources = db.prepare(`
    SELECT id, title, type, url, note, created_at
    FROM learning_resources
    WHERE unit_id = ?
    ORDER BY created_at DESC
  `).all(id) as DatabaseRow[]

  const sessions = db.prepare(`
    SELECT id, unit_id, duration_minutes, note, studied_at, created_at
    FROM learning_sessions
    WHERE unit_id = ?
    ORDER BY studied_at DESC, created_at DESC
    LIMIT 20
  `).all(id) as DatabaseRow[]

  const sessionTotals = db.prepare(`
    SELECT
      COUNT(*) AS session_count,
      SUM(duration_minutes) AS total_minutes
    FROM learning_sessions
    WHERE unit_id = ?
  `).get(id) as DatabaseRow

  // 获取子单元
  const children = db.prepare(`
    SELECT 
      id, parent_id, title, code, level, category, priority, status,
      est_hours_min, est_hours_max, description, user_summary_md,
      progress_percent, sort_order
    FROM learning_units
    WHERE parent_id = ?
    ORDER BY sort_order, code
  `).all(id) as DatabaseRow[]

  return {
    ...unit,
    dependencies: dependencies.map((d) => d.depends_on_unit_id),
    resources: resources as LearningResource[],
    sessions: sessions as LearningSession[],
    sessionStats: {
      sessionCount: (sessionTotals?.session_count as number) || 0,
      totalMinutes: (sessionTotals?.total_minutes as number) || 0,
    },
    children: children as LearningUnit[],
  } as LearningUnitWithChildren
}

/**
 * 更新学习单元状态和优先级
 */
export function updateLearningUnitStatus(
  id: string,
  status: LearningUnitStatus,
  priority: LearningUnitPriority,
  progressPercent?: number
): boolean {
  const result = db.prepare(`
    UPDATE learning_units
    SET status = ?,
        priority = ?,
        progress_percent = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(status, priority, progressPercent || 0, id)

  return result.changes > 0
}

/**
 * 更新学习单元总结
 */
export function updateLearningUnitSummary(id: string, summary: string | null): boolean {
  const result = db.prepare(`
    UPDATE learning_units
    SET user_summary_md = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(summary || null, id)

  return result.changes > 0
}

/**
 * 添加学习资源
 */
export function addResource(unitId: string, resource: Omit<LearningResource, 'id' | 'unit_id' | 'created_at'>): LearningResource {
  const id = uuidv4()
  db.prepare(`
    INSERT INTO learning_resources (id, unit_id, title, type, url, note)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    unitId,
    resource.title,
    resource.type,
    resource.url || null,
    resource.note || null
  )

  return {
    id,
    unit_id: unitId,
    ...resource,
    created_at: new Date().toISOString(),
  } as LearningResource
}

/**
 * 删除学习资源
 */
export function deleteResource(resourceId: string): boolean {
  const result = db.prepare(`
    DELETE FROM learning_resources
    WHERE id = ?
  `).run(resourceId)

  return result.changes > 0
}

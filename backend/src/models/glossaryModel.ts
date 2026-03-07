import db from '../db/database.js'
import { v4 as uuidv4 } from 'uuid'
import type { GlossaryItem, GlossaryItemInput } from '../types/index.js'
import type { DatabaseRow } from '../types/index.js'

/**
 * 获取所有术语
 */
export function getAllGlossaryItems(): GlossaryItem[] {
  return (db.prepare(`
    SELECT 
      id, term, tags_json, definition, analogy, usage,
      related_concepts_json, questions, created_at, updated_at
    FROM glossary_items
    ORDER BY created_at DESC
  `).all() as DatabaseRow[]).map((item) => ({
    ...item,
    tags: JSON.parse(item.tags_json || '[]') as string[],
    relatedConcepts: JSON.parse(item.related_concepts_json || '[]') as string[],
  })) as GlossaryItem[]
}

/**
 * 创建术语
 */
export function createGlossaryItem(item: GlossaryItemInput): GlossaryItem {
  const id = uuidv4()
  db.prepare(`
    INSERT INTO glossary_items (
      id, term, tags_json, definition, analogy, usage,
      related_concepts_json, questions
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    item.term,
    JSON.stringify(item.tags || []),
    item.definition || null,
    item.analogy || null,
    item.usage || null,
    JSON.stringify(item.relatedConcepts || []),
    item.questions || null
  )

  return getGlossaryItemById(id)!
}

/**
 * 更新术语
 */
export function updateGlossaryItem(id: string, item: Partial<GlossaryItemInput>): GlossaryItem | null {
  db.prepare(`
    UPDATE glossary_items
    SET term = ?,
        tags_json = ?,
        definition = ?,
        analogy = ?,
        usage = ?,
        related_concepts_json = ?,
        questions = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(
    item.term || '',
    JSON.stringify(item.tags || []),
    item.definition || null,
    item.analogy || null,
    item.usage || null,
    JSON.stringify(item.relatedConcepts || []),
    item.questions || null,
    id
  )

  return getGlossaryItemById(id)
}

/**
 * 删除术语
 */
export function deleteGlossaryItem(id: string): boolean {
  const result = db.prepare(`
    DELETE FROM glossary_items
    WHERE id = ?
  `).run(id)

  return result.changes > 0
}

/**
 * 根据ID获取术语
 */
function getGlossaryItemById(id: string): GlossaryItem | null {
  const item = db.prepare(`
    SELECT 
      id, term, tags_json, definition, analogy, usage,
      related_concepts_json, questions, created_at, updated_at
    FROM glossary_items
    WHERE id = ?
  `).get(id) as DatabaseRow | undefined

  if (!item) return null

  return {
    ...item,
    tags: JSON.parse(item.tags_json || '[]') as string[],
    relatedConcepts: JSON.parse(item.related_concepts_json || '[]') as string[],
  } as GlossaryItem
}

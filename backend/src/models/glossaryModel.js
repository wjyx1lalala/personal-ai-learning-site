import db from '../db/database.js'
import { v4 as uuidv4 } from 'uuid'

/**
 * 获取所有术语
 */
export function getAllGlossaryItems() {
  return db.prepare(`
    SELECT 
      id, term, tags_json, definition, analogy, usage,
      related_concepts_json, questions, created_at, updated_at
    FROM glossary_items
    ORDER BY created_at DESC
  `).all().map(item => ({
    ...item,
    tags: JSON.parse(item.tags_json || '[]'),
    relatedConcepts: JSON.parse(item.related_concepts_json || '[]')
  }))
}

/**
 * 创建术语
 */
export function createGlossaryItem(item) {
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

  return getGlossaryItemById(id)
}

/**
 * 更新术语
 */
export function updateGlossaryItem(id, item) {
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
    item.term,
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
export function deleteGlossaryItem(id) {
  const result = db.prepare(`
    DELETE FROM glossary_items
    WHERE id = ?
  `).run(id)

  return result.changes > 0
}

/**
 * 根据ID获取术语
 */
function getGlossaryItemById(id) {
  const item = db.prepare(`
    SELECT 
      id, term, tags_json, definition, analogy, usage,
      related_concepts_json, questions, created_at, updated_at
    FROM glossary_items
    WHERE id = ?
  `).get(id)

  if (!item) return null

  return {
    ...item,
    tags: JSON.parse(item.tags_json || '[]'),
    relatedConcepts: JSON.parse(item.related_concepts_json || '[]')
  }
}

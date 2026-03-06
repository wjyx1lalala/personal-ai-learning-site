import { v4 as uuidv4 } from 'uuid'
import db from '../db/database.js'

export function getSessionsByUnit(unitId) {
  return db.prepare(`
    SELECT id, unit_id, duration_minutes, note, studied_at, created_at
    FROM learning_sessions
    WHERE unit_id = ?
    ORDER BY studied_at DESC, created_at DESC
    LIMIT 20
  `).all(unitId)
}

export function getRecentSessions(limit = 20) {
  return db.prepare(`
    SELECT
      ls.id,
      ls.unit_id,
      ls.duration_minutes,
      ls.note,
      ls.studied_at,
      ls.created_at,
      lu.title AS unit_title,
      lu.code AS unit_code
    FROM learning_sessions ls
    JOIN learning_units lu ON lu.id = ls.unit_id
    ORDER BY ls.studied_at DESC, ls.created_at DESC
    LIMIT ?
  `).all(limit)
}

export function createSession({ unitId, durationMinutes, note, studiedAt }) {
  const id = uuidv4()
  db.prepare(`
    INSERT INTO learning_sessions (id, unit_id, duration_minutes, note, studied_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, unitId, durationMinutes, note || null, studiedAt)

  return db.prepare(`
    SELECT id, unit_id, duration_minutes, note, studied_at, created_at
    FROM learning_sessions
    WHERE id = ?
  `).get(id)
}

export function deleteSession(id) {
  const result = db.prepare(`
    DELETE FROM learning_sessions
    WHERE id = ?
  `).run(id)

  return result.changes > 0
}

export function getWeeklyReview(weekKey) {
  return db.prepare(`
    SELECT id, week_key, summary_md, wins, blockers, next_focus, updated_at, created_at
    FROM weekly_reviews
    WHERE week_key = ?
  `).get(weekKey)
}

export function upsertWeeklyReview({ weekKey, summaryMd, wins, blockers, nextFocus }) {
  const existing = getWeeklyReview(weekKey)

  if (existing) {
    db.prepare(`
      UPDATE weekly_reviews
      SET summary_md = ?,
          wins = ?,
          blockers = ?,
          next_focus = ?,
          updated_at = datetime('now')
      WHERE week_key = ?
    `).run(summaryMd || null, wins || null, blockers || null, nextFocus || null, weekKey)
  } else {
    db.prepare(`
      INSERT INTO weekly_reviews (id, week_key, summary_md, wins, blockers, next_focus)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(uuidv4(), weekKey, summaryMd || null, wins || null, blockers || null, nextFocus || null)
  }

  return getWeeklyReview(weekKey)
}

export function getRecentWeeklyReviews(limit = 8) {
  return db.prepare(`
    SELECT id, week_key, summary_md, wins, blockers, next_focus, updated_at, created_at
    FROM weekly_reviews
    ORDER BY week_key DESC
    LIMIT ?
  `).all(limit)
}

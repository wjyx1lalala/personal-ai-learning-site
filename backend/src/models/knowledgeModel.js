import { v4 as uuidv4 } from 'uuid'
import db from '../db/database.js'

function splitIntoChunks(content, maxLength = 320) {
  const paragraphs = content
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean)

  const chunks = []
  let current = ''

  paragraphs.forEach((paragraph) => {
    if (!current) {
      current = paragraph
      return
    }

    if (`${current}\n\n${paragraph}`.length <= maxLength) {
      current = `${current}\n\n${paragraph}`
      return
    }

    chunks.push(current)
    current = paragraph
  })

  if (current) {
    chunks.push(current)
  }

  return chunks.flatMap((chunk) => {
    if (chunk.length <= maxLength) return [chunk]

    const result = []
    let start = 0
    while (start < chunk.length) {
      result.push(chunk.slice(start, start + maxLength))
      start += maxLength
    }
    return result
  })
}

function normalizeText(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

function extractTerms(query) {
  const normalized = normalizeText(query)
  const words = normalized
    .split(/[^a-z0-9\u4e00-\u9fa5]+/i)
    .map((item) => item.trim())
    .filter((item) => item.length > 1)

  return Array.from(new Set(words))
}

function calculateScore(query, content) {
  const normalizedQuery = normalizeText(query)
  const normalizedContent = normalizeText(content)
  const terms = extractTerms(query)

  let score = 0

  if (normalizedQuery && normalizedContent.includes(normalizedQuery)) {
    score += 8
  }

  terms.forEach((term) => {
    if (normalizedContent.includes(term)) {
      score += term.length > 3 ? 3 : 1
    }
  })

  return score
}

function parseEmbedding(value) {
  if (!value) return null

  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function getKnowledgeDocuments() {
  const documents = db.prepare(`
    SELECT id, title, source, content, created_at, updated_at
    FROM knowledge_documents
    ORDER BY updated_at DESC
  `).all()

  const countStmt = db.prepare(`
    SELECT COUNT(*) AS count
    FROM knowledge_chunks
    WHERE document_id = ?
  `)

  return documents.map((document) => ({
    ...document,
    chunkCount: countStmt.get(document.id).count,
  }))
}

export function createKnowledgeDocument({ title, source, content }) {
  const documentId = uuidv4()
  const chunks = splitIntoChunks(content)
  const insertDocument = db.prepare(`
    INSERT INTO knowledge_documents (id, title, source, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
  `)
  const insertChunk = db.prepare(`
    INSERT INTO knowledge_chunks (id, document_id, chunk_index, content, token_count, created_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `)

  db.exec('BEGIN')
  try {
    insertDocument.run(documentId, title, source || null, content)
    chunks.forEach((chunk, index) => {
      insertChunk.run(uuidv4(), documentId, index, chunk, chunk.length)
    })
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }

  return {
    id: documentId,
    title,
    source,
    content,
    chunkCount: chunks.length,
  }
}

export function deleteKnowledgeDocument(id) {
  const result = db.prepare(`
    DELETE FROM knowledge_documents
    WHERE id = ?
  `).run(id)

  return result.changes > 0
}

export function getKnowledgeChunksByDocumentId(documentId) {
  return db.prepare(`
    SELECT id, document_id, chunk_index, content, embedding_json, embedding_model, embedding_status
    FROM knowledge_chunks
    WHERE document_id = ?
    ORDER BY chunk_index ASC
  `).all(documentId)
}

export function updateChunkEmbedding(id, embedding, model) {
  db.prepare(`
    UPDATE knowledge_chunks
    SET embedding_json = ?,
        embedding_model = ?,
        embedding_status = 'ready'
    WHERE id = ?
  `).run(JSON.stringify(embedding), model, id)
}

export function markDocumentChunksPending(documentId) {
  db.prepare(`
    UPDATE knowledge_chunks
    SET embedding_status = 'pending',
        embedding_json = NULL,
        embedding_model = NULL
    WHERE document_id = ?
  `).run(documentId)
}

export function getEmbeddingStats() {
  const stats = db.prepare(`
    SELECT
      COUNT(*) AS total_chunks,
      SUM(CASE WHEN embedding_json IS NOT NULL THEN 1 ELSE 0 END) AS embedded_chunks,
      SUM(CASE WHEN embedding_status = 'pending' THEN 1 ELSE 0 END) AS pending_chunks
    FROM knowledge_chunks
  `).get()

  return {
    totalChunks: stats.total_chunks || 0,
    embeddedChunks: stats.embedded_chunks || 0,
    pendingChunks: stats.pending_chunks || 0,
  }
}

export function getAllEmbeddableChunks() {
  return db.prepare(`
    SELECT
      kc.id,
      kc.document_id,
      kc.chunk_index,
      kc.content,
      kc.embedding_json,
      kc.embedding_model,
      kc.embedding_status,
      kd.title AS document_title,
      kd.source AS document_source
    FROM knowledge_chunks kc
    JOIN knowledge_documents kd ON kd.id = kc.document_id
    ORDER BY kd.updated_at DESC, kc.chunk_index ASC
  `).all()
}

export function searchKnowledgeByKeyword(query) {
  const chunks = db.prepare(`
    SELECT
      kc.id,
      kc.document_id,
      kc.chunk_index,
      kc.content,
      kd.title AS document_title,
      kd.source AS document_source
    FROM knowledge_chunks kc
    JOIN knowledge_documents kd ON kd.id = kc.document_id
  `).all()

  return chunks
    .map((chunk) => ({
      ...chunk,
      score: calculateScore(query, chunk.content),
    }))
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score || a.chunk_index - b.chunk_index)
    .slice(0, 8)
}

export function searchKnowledgeByEmbedding(queryEmbedding) {
  return getAllEmbeddableChunks()
    .map((chunk) => {
      const embedding = parseEmbedding(chunk.embedding_json)

      return {
        ...chunk,
        score: embedding ? 100 * cosineSafe(queryEmbedding, embedding) : 0,
      }
    })
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score || a.chunk_index - b.chunk_index)
    .slice(0, 8)
}

function cosineSafe(vectorA, vectorB) {
  if (!vectorA || !vectorB || vectorA.length !== vectorB.length) {
    return 0
  }

  let dot = 0
  let normA = 0
  let normB = 0

  for (let index = 0; index < vectorA.length; index += 1) {
    dot += vectorA[index] * vectorB[index]
    normA += vectorA[index] * vectorA[index]
    normB += vectorB[index] * vectorB[index]
  }

  if (!normA || !normB) return 0

  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

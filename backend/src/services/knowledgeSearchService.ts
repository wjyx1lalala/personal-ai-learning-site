import * as knowledgeModel from '../models/knowledgeModel.js'
import { createEmbedding, isEmbeddingConfigured } from './embeddingService.js'

interface EmbeddingResult {
  embeddedCount: number
  mode: 'embedding' | 'keyword'
  warning: string | null
}

interface ReindexResult {
  mode: 'embedding' | 'keyword'
  reindexedDocuments: number
  embeddedChunks: number
  warning: string | null
}

interface SearchResult {
  mode: 'embedding' | 'keyword'
  results: unknown[]
  message: string
  embeddingStats: {
    totalChunks: number
    embeddedChunks: number
    pendingChunks: number
  }
}

export async function embedDocumentChunks(documentId: string): Promise<EmbeddingResult> {
  if (!isEmbeddingConfigured()) {
    return {
      embeddedCount: 0,
      mode: 'keyword',
      warning: '未配置 embedding 服务，当前仅启用关键词检索。',
    }
  }

  const chunks = knowledgeModel.getKnowledgeChunksByDocumentId(documentId)
  let embeddedCount = 0

  for (const chunk of chunks) {
    const { embedding, model } = await createEmbedding(chunk.content)
    knowledgeModel.updateChunkEmbedding(chunk.id, embedding, model)
    embeddedCount += 1
  }

  return {
    embeddedCount,
    mode: 'embedding',
    warning: null,
  }
}

export async function reindexAllKnowledge(): Promise<ReindexResult> {
  if (!isEmbeddingConfigured()) {
    return {
      mode: 'keyword',
      reindexedDocuments: 0,
      embeddedChunks: 0,
      warning: '未配置 embedding 服务，无法重建语义索引。',
    }
  }

  const documents = knowledgeModel.getKnowledgeDocuments()
  let embeddedChunks = 0

  for (const document of documents) {
    knowledgeModel.markDocumentChunksPending(document.id)
    const result = await embedDocumentChunks(document.id)
    embeddedChunks += result.embeddedCount
  }

  return {
    mode: 'embedding',
    reindexedDocuments: documents.length,
    embeddedChunks,
    warning: null,
  }
}

export async function searchKnowledge(query: string): Promise<SearchResult> {
  const fallbackResults = knowledgeModel.searchKnowledgeByKeyword(query)
  const stats = knowledgeModel.getEmbeddingStats()

  if (!isEmbeddingConfigured() || stats.embeddedChunks === 0) {
    return {
      mode: 'keyword',
      results: fallbackResults,
      message: fallbackResults.length
        ? '当前使用关键词检索模式。要启用语义检索，请配置 embedding 服务并重建索引。'
        : '没有检索到匹配内容，建议补充资料或换一种提问方式。',
      embeddingStats: stats,
    }
  }

  const { embedding } = await createEmbedding(query)
  const semanticResults = knowledgeModel.searchKnowledgeByEmbedding(embedding)

  if (semanticResults.length > 0) {
    return {
      mode: 'embedding',
      results: semanticResults,
      message: '当前使用语义检索模式，结果按向量相似度排序。',
      embeddingStats: stats,
    }
  }

  return {
    mode: 'keyword',
    results: fallbackResults,
    message: fallbackResults.length
      ? '语义检索没有命中结果，已自动回退到关键词检索模式。'
      : '没有检索到匹配内容，建议补充资料或换一种提问方式。',
    embeddingStats: stats,
  }
}

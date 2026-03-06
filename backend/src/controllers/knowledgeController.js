import * as knowledgeModel from '../models/knowledgeModel.js'
import { isEmbeddingConfigured } from '../services/embeddingService.js'
import { generateRagAnswer } from '../services/llmService.js'
import {
  embedDocumentChunks,
  reindexAllKnowledge,
  searchKnowledge as searchKnowledgeWithStrategy,
} from '../services/knowledgeSearchService.js'
import { isLlmConfigured } from '../services/llmService.js'

export function getKnowledgeDocuments(req, res) {
  try {
    const documents = knowledgeModel.getKnowledgeDocuments()
    res.json(documents)
  } catch (error) {
    console.error('获取知识库文档失败:', error)
    res.status(500).json({ error: '获取知识库文档失败' })
  }
}

export function getKnowledgeStatus(req, res) {
  try {
    const stats = knowledgeModel.getEmbeddingStats()
    res.json({
      llmConfigured: isLlmConfigured(),
      embeddingConfigured: isEmbeddingConfigured(),
      embeddingStats: stats,
    })
  } catch (error) {
    console.error('获取知识库状态失败:', error)
    res.status(500).json({ error: '获取知识库状态失败' })
  }
}

export function createKnowledgeDocument(req, res) {
  try {
    const { title, source, content } = req.body

    if (!title || !content) {
      return res.status(400).json({ error: '标题和内容不能为空' })
    }
    const document = knowledgeModel.createKnowledgeDocument({ title, source, content })
    res.status(201).json(document)
  } catch (error) {
    console.error('创建知识库文档失败:', error)
    res.status(500).json({ error: '创建知识库文档失败' })
  }
}

export async function createKnowledgeDocumentWithEmbedding(req, res) {
  try {
    const { title, source, content } = req.body

    if (!title || !content) {
      return res.status(400).json({ error: '标题和内容不能为空' })
    }

    const document = knowledgeModel.createKnowledgeDocument({ title, source, content })
    const embeddingResult = await embedDocumentChunks(document.id)

    res.status(201).json({
      ...document,
      indexingMode: embeddingResult.mode,
      indexingWarning: embeddingResult.warning,
      embeddedCount: embeddingResult.embeddedCount,
      embeddingStats: knowledgeModel.getEmbeddingStats(),
    })
  } catch (error) {
    console.error('创建知识库文档并索引失败:', error)
    res.status(500).json({ error: '创建知识库文档并索引失败' })
  }
}

export function deleteKnowledgeDocument(req, res) {
  try {
    const { id } = req.params
    const success = knowledgeModel.deleteKnowledgeDocument(id)

    if (!success) {
      return res.status(404).json({ error: '文档不存在' })
    }

    res.json({ success: true })
  } catch (error) {
    console.error('删除知识库文档失败:', error)
    res.status(500).json({ error: '删除知识库文档失败' })
  }
}

export async function searchKnowledge(req, res) {
  try {
    const { query } = req.body

    if (!query?.trim()) {
      return res.status(400).json({ error: '请输入检索问题' })
    }

    const searchResult = await searchKnowledgeWithStrategy(query)
    res.json({
      query,
      results: searchResult.results,
      mode: searchResult.mode,
      embeddingStats: searchResult.embeddingStats,
      message: searchResult.message,
    })
  } catch (error) {
    console.error('知识库检索失败:', error)
    res.status(500).json({ error: '知识库检索失败' })
  }
}

export async function answerWithKnowledge(req, res) {
  try {
    const { query } = req.body

    if (!query?.trim()) {
      return res.status(400).json({ error: '请输入问题后再生成答案' })
    }

    const searchResult = await searchKnowledgeWithStrategy(query)
    const results = searchResult.results

    if (results.length === 0) {
      return res.json({
        query,
        answer: '当前知识库中没有检索到相关资料，请先补充资料，或者换一种表达方式再试。',
        results: [],
        references: [],
        mode: 'empty',
        retrievalMode: searchResult.mode,
        embeddingStats: searchResult.embeddingStats,
        warning: '没有可供生成答案的知识片段。',
      })
    }

    const generated = await generateRagAnswer({ query, chunks: results })

    res.json({
      query,
      answer: generated.answer,
      results,
      references: generated.references || [],
      retrievalMode: searchResult.mode,
      embeddingStats: searchResult.embeddingStats,
      mode: generated.mode,
      warning: generated.warning,
    })
  } catch (error) {
    console.error('RAG 生成答案失败:', error)
    res.status(500).json({ error: 'RAG 生成答案失败', detail: error.message })
  }
}

export async function reindexKnowledge(req, res) {
  try {
    const result = await reindexAllKnowledge()
    res.json({
      ...result,
      embeddingStats: knowledgeModel.getEmbeddingStats(),
    })
  } catch (error) {
    console.error('重建知识库索引失败:', error)
    res.status(500).json({ error: '重建知识库索引失败', detail: error.message })
  }
}

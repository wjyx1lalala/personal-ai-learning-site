import { useCallback, useEffect, useState } from 'react'
import {
  answerKnowledge,
  createKnowledgeDocument,
  deleteKnowledgeDocument,
  fetchKnowledgeDocuments,
  fetchKnowledgeStatus,
  reindexKnowledge,
  searchKnowledge,
} from '../services/api'
import type {
  KnowledgeDocument,
  KnowledgeSearchResult,
  KnowledgeAnswerResponse,
  KnowledgeStatus,
} from '../types'

export function useKnowledgeBase() {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([])
  const [results, setResults] = useState<KnowledgeSearchResult[]>([])
  const [message, setMessage] = useState('')
  const [answer, setAnswer] = useState('')
  const [answerMode, setAnswerMode] = useState<'idle' | 'llm' | 'fallback'>('idle')
  const [answerWarning, setAnswerWarning] = useState('')
  const [references, setReferences] = useState<Array<{ chunkId: string; refId: number }>>([])
  const [retrievalMode, setRetrievalMode] = useState<'embedding' | 'keyword'>('keyword')
  const [embeddingStats, setEmbeddingStats] = useState({
    totalChunks: 0,
    embeddedChunks: 0,
    pendingChunks: 0,
  })
  const [capabilities, setCapabilities] = useState({
    llmConfigured: false,
    embeddingConfigured: false,
  })
  const [loadingDocuments, setLoadingDocuments] = useState(true)
  const [searching, setSearching] = useState(false)
  const [answering, setAnswering] = useState(false)
  const [reindexing, setReindexing] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadDocuments = useCallback(async () => {
    setLoadingDocuments(true)
    try {
      const [documentsData, statusData] = await Promise.all([
        fetchKnowledgeDocuments(),
        fetchKnowledgeStatus(),
      ])
      setDocuments(documentsData)
      setCapabilities({
        llmConfigured: (statusData as any).llmConfigured || false,
        embeddingConfigured: (statusData as any).embeddingConfigured || false,
      })
      setEmbeddingStats((statusData as any).embeddingStats || {
        totalChunks: 0,
        embeddedChunks: 0,
        pendingChunks: 0,
      })
    } finally {
      setLoadingDocuments(false)
    }
  }, [])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  const addDocument = useCallback(
    async (payload: Omit<KnowledgeDocument, 'id' | 'created_at' | 'updated_at'>) => {
      setSubmitting(true)
      try {
        const created = await createKnowledgeDocument(payload)
        setDocuments((prev) => [created, ...prev])
        await loadDocuments()
        return created
      } finally {
        setSubmitting(false)
      }
    },
    [loadDocuments],
  )

  const removeDocument = useCallback(
    async (id: number) => {
      setSubmitting(true)
      try {
        await deleteKnowledgeDocument(id)
        setDocuments((prev) => prev.filter((item) => item.id !== id))
        setResults((prev) => prev.filter((item) => (item as any).document_id !== id))
        setAnswer('')
        setAnswerMode('idle')
        setAnswerWarning('')
        setReferences([])
        await loadDocuments()
      } finally {
        setSubmitting(false)
      }
    },
    [loadDocuments],
  )

  const ask = useCallback(async (query: string) => {
    setSearching(true)
    try {
      const data = await searchKnowledge({ query })
      setResults(data.results || [])
      setMessage((data as any).message || '')
      setRetrievalMode((data as any).mode || 'keyword')
      setEmbeddingStats((data as any).embeddingStats || { totalChunks: 0, embeddedChunks: 0, pendingChunks: 0 })
      setAnswer('')
      setAnswerMode('idle')
      setAnswerWarning('')
      setReferences([])
      return data
    } finally {
      setSearching(false)
    }
  }, [])

  const generateAnswer = useCallback(async (query: string) => {
    setAnswering(true)
    try {
      const data = await answerKnowledge({ query, results })
      setResults(data.results || [])
      setAnswer(data.answer || '')
      setAnswerMode(data.answer_mode || 'idle')
      setAnswerWarning(data.answer_warning || '')
      setReferences(data.references || [])
      setRetrievalMode(data.retrieval_mode || 'keyword')
      setEmbeddingStats((data as any).embeddingStats || { totalChunks: 0, embeddedChunks: 0, pendingChunks: 0 })
      return data
    } finally {
      setAnswering(false)
    }
  }, [results])

  const rebuildIndex = useCallback(async () => {
    setReindexing(true)
    try {
      const data = await reindexKnowledge()
      setEmbeddingStats((data as any).embeddingStats || { totalChunks: 0, embeddedChunks: 0, pendingChunks: 0 })
      await loadDocuments()
      return data
    } finally {
      setReindexing(false)
    }
  }, [loadDocuments])

  return {
    documents,
    results,
    message,
    answer,
    answerMode,
    answerWarning,
    references,
    retrievalMode,
    embeddingStats,
    capabilities,
    loadingDocuments,
    searching,
    answering,
    reindexing,
    submitting,
    reloadDocuments: loadDocuments,
    addDocument,
    removeDocument,
    ask,
    generateAnswer,
    rebuildIndex,
  }
}

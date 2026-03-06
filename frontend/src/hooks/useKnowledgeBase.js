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

export function useKnowledgeBase() {
  const [documents, setDocuments] = useState([])
  const [results, setResults] = useState([])
  const [message, setMessage] = useState('')
  const [answer, setAnswer] = useState('')
  const [answerMode, setAnswerMode] = useState('idle')
  const [answerWarning, setAnswerWarning] = useState('')
  const [references, setReferences] = useState([])
  const [retrievalMode, setRetrievalMode] = useState('keyword')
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
        llmConfigured: statusData.llmConfigured,
        embeddingConfigured: statusData.embeddingConfigured,
      })
      setEmbeddingStats(statusData.embeddingStats || {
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
    async (payload) => {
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
    [],
  )

  const removeDocument = useCallback(async (id) => {
    setSubmitting(true)
    try {
      await deleteKnowledgeDocument(id)
      setDocuments((prev) => prev.filter((item) => item.id !== id))
      setResults((prev) => prev.filter((item) => item.document_id !== id))
      setAnswer('')
      setAnswerMode('idle')
      setAnswerWarning('')
      setReferences([])
      await loadDocuments()
    } finally {
      setSubmitting(false)
    }
  }, [loadDocuments])

  const ask = useCallback(async (query) => {
    setSearching(true)
    try {
      const data = await searchKnowledge({ query })
      setResults(data.results || [])
      setMessage(data.message || '')
      setRetrievalMode(data.mode || 'keyword')
      setEmbeddingStats(data.embeddingStats || { totalChunks: 0, embeddedChunks: 0, pendingChunks: 0 })
      setAnswer('')
      setAnswerMode('idle')
      setAnswerWarning('')
      setReferences([])
      return data
    } finally {
      setSearching(false)
    }
  }, [])

  const generateAnswer = useCallback(async (query) => {
    setAnswering(true)
    try {
      const data = await answerKnowledge({ query })
      setResults(data.results || [])
      setAnswer(data.answer || '')
      setAnswerMode(data.mode || 'idle')
      setAnswerWarning(data.warning || '')
      setReferences(data.references || [])
      setRetrievalMode(data.retrievalMode || 'keyword')
      setEmbeddingStats(data.embeddingStats || { totalChunks: 0, embeddedChunks: 0, pendingChunks: 0 })
      return data
    } finally {
      setAnswering(false)
    }
  }, [])

  const rebuildIndex = useCallback(async () => {
    setReindexing(true)
    try {
      const data = await reindexKnowledge()
      setEmbeddingStats(data.embeddingStats || { totalChunks: 0, embeddedChunks: 0, pendingChunks: 0 })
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

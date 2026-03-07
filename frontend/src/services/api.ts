import axios from 'axios'
import type {
  GlossaryItem,
  GlossaryFormData,
  LearningTreeNode,
  LearningUnit,
  LearningResource,
  LearningSession,
  Stats,
  WeeklyReview,
  WeeklyReviewDraft,
  KnowledgeDocument,
  KnowledgeSearchResponse,
  KnowledgeAnswerResponse,
  KnowledgeStatus,
  UpdateStatusPayload,
  SearchKnowledgePayload,
  AnswerKnowledgePayload,
} from '../types'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

export async function fetchLearningTree(): Promise<LearningTreeNode[]> {
  const { data } = await api.get('/learning-units/tree')
  return data
}

export async function fetchLearningUnit(id: number): Promise<LearningUnit> {
  const { data } = await api.get(`/learning-units/${id}`)
  return data
}

export async function updateLearningUnitStatus(
  id: number,
  payload: UpdateStatusPayload
): Promise<LearningUnit> {
  const { data } = await api.patch(`/learning-units/${id}/status`, payload)
  return data
}

export async function updateLearningUnitSummary(
  id: number,
  summary: string
): Promise<LearningUnit> {
  const { data } = await api.patch(`/learning-units/${id}/summary`, { summary })
  return data
}

export async function addLearningResource(
  id: number,
  payload: Omit<LearningResource, 'id' | 'created_at'>
): Promise<LearningResource> {
  const { data } = await api.post(`/learning-units/${id}/resources`, payload)
  return data
}

export async function deleteLearningResource(id: number, resourceId: number): Promise<void> {
  const { data } = await api.delete(`/learning-units/${id}/resources/${resourceId}`)
  return data
}

export async function fetchGlossary(): Promise<GlossaryItem[]> {
  const { data } = await api.get('/glossary')
  return data
}

export async function createGlossary(payload: GlossaryFormData): Promise<GlossaryItem> {
  const { data } = await api.post('/glossary', payload)
  return data
}

export async function updateGlossary(id: number, payload: Partial<GlossaryFormData>): Promise<GlossaryItem> {
  const { data } = await api.put(`/glossary/${id}`, payload)
  return data
}

export async function deleteGlossary(id: number): Promise<void> {
  const { data } = await api.delete(`/glossary/${id}`)
  return data
}

export async function fetchStats(): Promise<Stats> {
  const { data } = await api.get('/stats')
  return data
}

export async function createLearningSession(
  payload: Omit<LearningSession, 'id' | 'created_at'>
): Promise<LearningSession> {
  const { data } = await api.post('/learning-log/sessions', payload)
  return data
}

export async function deleteLearningSession(id: number): Promise<void> {
  const { data } = await api.delete(`/learning-log/sessions/${id}`)
  return data
}

export async function fetchLearningDashboard(): Promise<{
  stats: Stats
  weekly_reviews: WeeklyReview[]
}> {
  const { data } = await api.get('/learning-log/dashboard')
  return data
}

export async function fetchWeeklyReview(weekKey: string): Promise<WeeklyReview | null> {
  const { data } = await api.get('/learning-log/weekly-review', {
    params: { weekKey },
  })
  return data
}

export async function upsertWeeklyReview(payload: WeeklyReviewDraft & { week_key: string }): Promise<WeeklyReview> {
  const { data } = await api.put('/learning-log/weekly-review', payload)
  return data
}

export async function fetchKnowledgeDocuments(): Promise<KnowledgeDocument[]> {
  const { data } = await api.get('/knowledge/documents')
  return data
}

export async function fetchKnowledgeStatus(): Promise<KnowledgeStatus> {
  const { data } = await api.get('/knowledge/status')
  return data
}

export async function createKnowledgeDocument(
  payload: Omit<KnowledgeDocument, 'id' | 'created_at' | 'updated_at'>
): Promise<KnowledgeDocument> {
  const { data } = await api.post('/knowledge/documents', payload)
  return data
}

export async function deleteKnowledgeDocument(id: number): Promise<void> {
  const { data } = await api.delete(`/knowledge/documents/${id}`)
  return data
}

export async function searchKnowledge(payload: SearchKnowledgePayload): Promise<KnowledgeSearchResponse> {
  const { data } = await api.post('/knowledge/search', payload)
  return data
}

export async function answerKnowledge(payload: AnswerKnowledgePayload): Promise<KnowledgeAnswerResponse> {
  const { data } = await api.post('/knowledge/answer', payload)
  return data
}

export async function reindexKnowledge(): Promise<{ message: string }> {
  const { data } = await api.post('/knowledge/reindex')
  return data
}

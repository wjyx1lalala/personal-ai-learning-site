import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

export async function fetchLearningTree() {
  const { data } = await api.get('/learning-units/tree')
  return data
}

export async function fetchLearningUnit(id) {
  const { data } = await api.get(`/learning-units/${id}`)
  return data
}

export async function updateLearningUnitStatus(id, payload) {
  const { data } = await api.patch(`/learning-units/${id}/status`, payload)
  return data
}

export async function updateLearningUnitSummary(id, summary) {
  const { data } = await api.patch(`/learning-units/${id}/summary`, { summary })
  return data
}

export async function addLearningResource(id, payload) {
  const { data } = await api.post(`/learning-units/${id}/resources`, payload)
  return data
}

export async function deleteLearningResource(id, resourceId) {
  const { data } = await api.delete(`/learning-units/${id}/resources/${resourceId}`)
  return data
}

export async function fetchGlossary() {
  const { data } = await api.get('/glossary')
  return data
}

export async function createGlossary(payload) {
  const { data } = await api.post('/glossary', payload)
  return data
}

export async function updateGlossary(id, payload) {
  const { data } = await api.put(`/glossary/${id}`, payload)
  return data
}

export async function deleteGlossary(id) {
  const { data } = await api.delete(`/glossary/${id}`)
  return data
}

export async function fetchStats() {
  const { data } = await api.get('/stats')
  return data
}

export async function createLearningSession(payload) {
  const { data } = await api.post('/learning-log/sessions', payload)
  return data
}

export async function deleteLearningSession(id) {
  const { data } = await api.delete(`/learning-log/sessions/${id}`)
  return data
}

export async function fetchLearningDashboard() {
  const { data } = await api.get('/learning-log/dashboard')
  return data
}

export async function fetchWeeklyReview(weekKey) {
  const { data } = await api.get('/learning-log/weekly-review', {
    params: { weekKey },
  })
  return data
}

export async function upsertWeeklyReview(payload) {
  const { data } = await api.put('/learning-log/weekly-review', payload)
  return data
}

export async function fetchKnowledgeDocuments() {
  const { data } = await api.get('/knowledge/documents')
  return data
}

export async function fetchKnowledgeStatus() {
  const { data } = await api.get('/knowledge/status')
  return data
}

export async function createKnowledgeDocument(payload) {
  const { data } = await api.post('/knowledge/documents', payload)
  return data
}

export async function deleteKnowledgeDocument(id) {
  const { data } = await api.delete(`/knowledge/documents/${id}`)
  return data
}

export async function searchKnowledge(payload) {
  const { data } = await api.post('/knowledge/search', payload)
  return data
}

export async function answerKnowledge(payload) {
  const { data } = await api.post('/knowledge/answer', payload)
  return data
}

export async function reindexKnowledge() {
  const { data } = await api.post('/knowledge/reindex')
  return data
}

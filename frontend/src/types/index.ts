// Glossary types
export interface GlossaryItem {
  id: number
  term: string
  definition: string
  tags: string[]
  created_at: string
  updated_at: string
}

export interface GlossaryFormData {
  term: string
  definition: string
  tags: string[]
}

// Learning Path types
export interface LearningUnit {
  id: number
  code: string
  title: string
  description?: string
  status: 'not_started' | 'in_progress' | 'completed'
  priority: 'high' | 'normal' | 'low'
  estimated_hours?: number
  summary_md?: string
  dependencies?: number[]
  resources?: LearningResource[]
  sessions?: LearningSession[]
}

export interface LearningResource {
  id: number
  title: string
  type: 'article' | 'video' | 'book' | 'course' | 'note' | 'other'
  url?: string
  note?: string
  created_at: string
}

export interface LearningSession {
  id: number
  studied_at: string
  duration_minutes: number
  note?: string
  created_at: string
}

export interface LearningTreeNode extends LearningUnit {
  children?: LearningTreeNode[]
}

// Stats types
export interface Stats {
  total_units: number
  completed_units: number
  in_progress_units: number
  not_started_units: number
  total_estimated_hours: number
  completed_hours: number
  high_priority_count: number
  normal_priority_count: number
  low_priority_count: number
}

// Progress types
export interface WeeklyReview {
  week_key: string
  summary_md?: string
  wins?: string
  blockers?: string
  next_focus?: string
  created_at?: string
  updated_at?: string
}

export interface WeeklyReviewDraft {
  summary_md: string
  wins: string
  blockers: string
  next_focus: string
}

// Knowledge Base types
export interface KnowledgeDocument {
  id: number
  title: string
  source: string
  content: string
  created_at: string
  updated_at: string
}

export interface KnowledgeSearchResult {
  id: string
  document_title: string
  document_source?: string
  content: string
  chunk_index: number
  score: number
}

export interface KnowledgeSearchResponse {
  results: KnowledgeSearchResult[]
  draft_answer?: string
}

export interface KnowledgeAnswerResponse {
  answer: string
  answer_mode: 'llm' | 'fallback'
  answer_warning?: string
  references: Array<{
    chunkId: string
    refId: number
  }>
  retrieval_mode: 'embedding' | 'keyword'
}

export interface KnowledgeStatus {
  total_documents: number
  total_chunks: number
  last_indexed_at?: string
}

// API types
export interface UpdateStatusPayload {
  status: 'not_started' | 'in_progress' | 'completed'
}

export interface SearchKnowledgePayload {
  query: string
  mode?: 'embedding' | 'keyword'
  limit?: number
}

export interface AnswerKnowledgePayload {
  query: string
  results: KnowledgeSearchResult[]
}

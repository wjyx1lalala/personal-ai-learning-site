import type { Request, Response } from 'express'

// Express types
export type ExpressRequest = Request
export type ExpressResponse = Response

// Database types
export interface DatabaseRow {
  [key: string]: any
}

// Glossary types
export interface GlossaryItem {
  id: string
  term: string
  tags: string[]
  definition?: string
  analogy?: string
  usage?: string
  relatedConcepts?: string[]
  questions?: string
  created_at?: string
  updated_at?: string
}

export interface GlossaryItemInput {
  term: string
  tags?: string[]
  definition?: string
  analogy?: string
  usage?: string
  relatedConcepts?: string[]
  questions?: string
}

// Learning Units types
export type LearningUnitLevel = 'module' | 'submodule' | 'topic'
export type LearningUnitStatus = 'not_started' | 'in_progress' | 'completed'
export type LearningUnitPriority = 'high' | 'normal' | 'low'

export interface LearningUnit {
  id: string
  parent_id?: string | null
  title: string
  code: string
  level: LearningUnitLevel
  category: string
  priority: LearningUnitPriority
  status: LearningUnitStatus
  est_hours_min: number
  est_hours_max: number
  description?: string | null
  user_summary_md?: string | null
  progress_percent?: number
  sort_order?: number
  created_at?: string
  updated_at?: string
}

export interface LearningUnitDependency {
  id: string
  unit_id: string
  depends_on_unit_id: string
  created_at?: string
}

export interface LearningResource {
  id: string
  unit_id: string
  title: string
  type: 'article' | 'video' | 'book' | 'course' | 'note' | 'other'
  url?: string | null
  note?: string | null
  created_at?: string
}

export interface LearningSession {
  id: string
  unit_id: string
  studied_at: string
  duration_minutes: number
  note?: string | null
  created_at?: string
}

// Knowledge Base types
export interface KnowledgeDocument {
  id: string
  title: string
  source?: string | null
  content: string
  created_at?: string
  updated_at?: string
}

export interface KnowledgeChunk {
  id: string
  document_id: string
  chunk_index: number
  content: string
  embedding?: string | null
  created_at?: string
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

export interface WeeklyReview {
  week_key: string
  summary_md?: string | null
  wins?: string | null
  blockers?: string | null
  next_focus?: string | null
  created_at?: string
  updated_at?: string
}

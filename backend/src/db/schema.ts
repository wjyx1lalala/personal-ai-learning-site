import db from './database.js'
import type { DatabaseRow } from '../types/index.js'

function ensureColumn(tableName: string, columnName: string, columnDefinition: string): void {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all() as DatabaseRow[]
  const hasColumn = columns.some((column) => column.name === columnName)

  if (!hasColumn) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`)
  }
}

/**
 * 初始化数据库表结构
 */
export function initDatabase(): void {
  // 学习单元表
  db.exec(`
    CREATE TABLE IF NOT EXISTS learning_units (
      id TEXT PRIMARY KEY,
      parent_id TEXT,
      title TEXT NOT NULL,
      code TEXT NOT NULL,
      level TEXT NOT NULL CHECK(level IN ('module', 'submodule', 'topic')),
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('high', 'normal', 'low')),
      status TEXT NOT NULL DEFAULT 'not_started' CHECK(status IN ('not_started', 'in_progress', 'completed')),
      est_hours_min REAL NOT NULL DEFAULT 0,
      est_hours_max REAL NOT NULL DEFAULT 0,
      description TEXT,
      user_summary_md TEXT,
      progress_percent INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (parent_id) REFERENCES learning_units(id) ON DELETE CASCADE
    )
  `)

  // 学习单元依赖关系表
  db.exec(`
    CREATE TABLE IF NOT EXISTS learning_unit_dependencies (
      id TEXT PRIMARY KEY,
      unit_id TEXT NOT NULL,
      depends_on_unit_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (unit_id) REFERENCES learning_units(id) ON DELETE CASCADE,
      FOREIGN KEY (depends_on_unit_id) REFERENCES learning_units(id) ON DELETE CASCADE,
      UNIQUE(unit_id, depends_on_unit_id)
    )
  `)

  // 学习资源表
  db.exec(`
    CREATE TABLE IF NOT EXISTS learning_resources (
      id TEXT PRIMARY KEY,
      unit_id TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('article', 'video', 'book', 'course', 'note', 'other')),
      url TEXT,
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (unit_id) REFERENCES learning_units(id) ON DELETE CASCADE
    )
  `)

  // 术语表
  db.exec(`
    CREATE TABLE IF NOT EXISTS glossary_items (
      id TEXT PRIMARY KEY,
      term TEXT NOT NULL UNIQUE,
      tags_json TEXT NOT NULL DEFAULT '[]',
      definition TEXT,
      analogy TEXT,
      usage TEXT,
      related_concepts_json TEXT DEFAULT '[]',
      questions TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `)

  // 知识库文档表
  db.exec(`
    CREATE TABLE IF NOT EXISTS knowledge_documents (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      source TEXT,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `)

  // 知识库分块表
  db.exec(`
    CREATE TABLE IF NOT EXISTS knowledge_chunks (
      id TEXT PRIMARY KEY,
      document_id TEXT NOT NULL,
      chunk_index INTEGER NOT NULL,
      content TEXT NOT NULL,
      token_count INTEGER DEFAULT 0,
      embedding_json TEXT,
      embedding_model TEXT,
      embedding_status TEXT DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (document_id) REFERENCES knowledge_documents(id) ON DELETE CASCADE
    )
  `)

  // 学习日志表
  db.exec(`
    CREATE TABLE IF NOT EXISTS learning_sessions (
      id TEXT PRIMARY KEY,
      unit_id TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      note TEXT,
      studied_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (unit_id) REFERENCES learning_units(id) ON DELETE CASCADE
    )
  `)

  // 每周回顾表
  db.exec(`
    CREATE TABLE IF NOT EXISTS weekly_reviews (
      id TEXT PRIMARY KEY,
      week_key TEXT NOT NULL UNIQUE,
      summary_md TEXT,
      wins TEXT,
      blockers TEXT,
      next_focus TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `)

  ensureColumn('knowledge_chunks', 'embedding_json', 'TEXT')
  ensureColumn('knowledge_chunks', 'embedding_model', 'TEXT')
  ensureColumn('knowledge_chunks', 'embedding_status', "TEXT DEFAULT 'pending'")

  // 创建索引
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_learning_units_parent_id ON learning_units(parent_id);
    CREATE INDEX IF NOT EXISTS idx_learning_units_code ON learning_units(code);
    CREATE INDEX IF NOT EXISTS idx_learning_units_status ON learning_units(status);
    CREATE INDEX IF NOT EXISTS idx_learning_units_priority ON learning_units(priority);
    CREATE INDEX IF NOT EXISTS idx_dependencies_unit_id ON learning_unit_dependencies(unit_id);
    CREATE INDEX IF NOT EXISTS idx_dependencies_depends_on ON learning_unit_dependencies(depends_on_unit_id);
    CREATE INDEX IF NOT EXISTS idx_resources_unit_id ON learning_resources(unit_id);
    CREATE INDEX IF NOT EXISTS idx_glossary_term ON glossary_items(term);
    CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_document_id ON knowledge_chunks(document_id);
    CREATE INDEX IF NOT EXISTS idx_knowledge_documents_title ON knowledge_documents(title);
    CREATE INDEX IF NOT EXISTS idx_learning_sessions_unit_id ON learning_sessions(unit_id);
    CREATE INDEX IF NOT EXISTS idx_learning_sessions_studied_at ON learning_sessions(studied_at);
    CREATE INDEX IF NOT EXISTS idx_weekly_reviews_week_key ON weekly_reviews(week_key);
  `)

  console.log('✅ 数据库表结构初始化完成')
}

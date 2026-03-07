import type { ColumnsType } from 'antd/es/table'
import type { WeeklyReviewDraft } from '../../types'

export const LEVEL_COLUMNS: ColumnsType = [
  { title: '层级', dataIndex: 'level', key: 'level' },
  { title: '总数', dataIndex: 'total', key: 'total' },
  { title: '已完成', dataIndex: 'completed', key: 'completed' },
  { title: '进行中', dataIndex: 'in_progress', key: 'in_progress' },
]

export const PRIORITY_COLUMNS: ColumnsType = [
  { title: '优先级', dataIndex: 'priority', key: 'priority' },
  { title: '总数', dataIndex: 'total', key: 'total' },
  { title: '已完成', dataIndex: 'completed', key: 'completed' },
]

export const EMPTY_REVIEW_DRAFT: WeeklyReviewDraft = {
  summary_md: '',
  wins: '',
  blockers: '',
  next_focus: '',
}

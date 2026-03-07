export const STATUS_OPTIONS = [
  { label: '未开始', value: 'not_started', color: 'default' },
  { label: '进行中', value: 'in_progress', color: 'processing' },
  { label: '已完成', value: 'completed', color: 'success' },
] as const

export const PRIORITY_OPTIONS = [
  { label: '高优先级', value: 'high', color: 'red' },
  { label: '正常', value: 'normal', color: 'blue' },
  { label: '低优先级', value: 'low', color: 'gold' },
] as const

export const RESOURCE_TYPE_OPTIONS = [
  { label: '文章', value: 'article' },
  { label: '视频', value: 'video' },
  { label: '书籍', value: 'book' },
  { label: '课程', value: 'course' },
  { label: '笔记', value: 'note' },
  { label: '其他', value: 'other' },
] as const

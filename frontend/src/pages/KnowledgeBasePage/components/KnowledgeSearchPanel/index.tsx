import { Button, Card, Input, Space, Tag, Typography } from 'antd'
import { RobotOutlined, SearchOutlined } from '@ant-design/icons'

import { QUICK_PROMPTS } from '../../constants'
import styles from './index.module.css'

interface KnowledgeSearchPanelProps {
  query: string
  searching: boolean
  answering: boolean
  searchMessage?: string
  setQuery: (query: string) => void
  onSearch: () => void
  onGenerateAnswer: () => void
}

function KnowledgeSearchPanel({
  query,
  searching,
  answering,
  searchMessage,
  setQuery,
  onSearch,
  onGenerateAnswer,
}: KnowledgeSearchPanelProps) {
  return (
    <Card className={styles.panelCard} title="问答工作区">
      <Typography.Paragraph className={styles.helper}>
        示例：`RAG 为什么需要 chunking？`、`temperature 参数会影响什么？`、`如何设计 Prompt 评估？`
      </Typography.Paragraph>

      <Space.Compact className={styles.questionArea} style={{ width: '100%' }}>
        <Input
          value={query}
          placeholder="输入你想从知识库中查找的问题"
          onChange={(event) => setQuery(event.target.value)}
          onPressEnter={onSearch}
          className={styles.queryInput}
        />
        <Button type="primary" icon={<SearchOutlined />} loading={searching} onClick={onSearch}>
          检索
        </Button>
        <Button icon={<RobotOutlined />} loading={answering} onClick={onGenerateAnswer}>
          生成答案
        </Button>
      </Space.Compact>

      <div className={styles.quickPrompts}>
        {QUICK_PROMPTS.map((item) => (
          <Tag key={item} className={styles.promptTag} onClick={() => setQuery(item)}>
            {item}
          </Tag>
        ))}
      </div>

      <Typography.Paragraph className={styles.helper} style={{ marginTop: 14, marginBottom: 0 }}>
        {searchMessage || '检索结果会按相关性排序展示，方便你继续整理答案或后续接模型生成。'}
      </Typography.Paragraph>
    </Card>
  )
}

export default KnowledgeSearchPanel

import { Card, Tag, Space, Button, Tooltip } from 'antd'
import { EditOutlined, DeleteOutlined, CalendarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { GlossaryItem } from '../../types'
import styles from './index.module.css'

const TAG_COLORS: Record<string, string> = {
  基础概念: 'blue',
  '大模型/LLM': 'purple',
  '向量/检索': 'green',
  工程实践: 'orange',
  API调用: 'cyan',
  项目实战: 'magenta',
  其他: 'default',
}

interface GlossaryCardProps {
  item: GlossaryItem & { analogy?: string; usage?: string; relatedConcepts?: string[]; questions?: string }
  onEdit: (item: GlossaryItem) => void
  onDelete: (id: number) => void
}

function GlossaryCard({ item, onEdit, onDelete }: GlossaryCardProps) {
  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('YYYY-MM-DD')
  }

  return (
    <Card
      className={styles.card}
      hoverable
      actions={[
        <Tooltip title="编辑" key="edit">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => onEdit(item)}
          />
        </Tooltip>,
        <Tooltip title="删除" key="delete">
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => onDelete(item.id)}
          />
        </Tooltip>,
      ]}
    >
      <div className={styles.header}>
        <h3 className={styles.term}>{item.term}</h3>
        {(item as any).createdAt || item.created_at ? (
          <span className={styles.date}>
            <CalendarOutlined /> {formatDate((item as any).createdAt || item.created_at)}
          </span>
        ) : null}
      </div>

      {item.tags && item.tags.length > 0 && (
        <div className={styles.tags}>
          <Space wrap size="small">
            {item.tags.map((tag) => (
              <Tag key={tag} color={TAG_COLORS[tag] || 'default'}>
                {tag}
              </Tag>
            ))}
          </Space>
        </div>
      )}

      {item.definition && (
        <div className={styles.section}>
          <div className={styles.label}>定义：</div>
          <div className={styles.content}>{item.definition}</div>
        </div>
      )}

      {(item as any).analogy && (
        <div className={styles.section}>
          <div className={styles.label}>通俗比喻：</div>
          <div className={styles.content}>{(item as any).analogy}</div>
        </div>
      )}

      {(item as any).usage && (
        <div className={styles.section}>
          <div className={styles.label}>用途：</div>
          <div className={styles.content}>{(item as any).usage}</div>
        </div>
      )}

      {(item as any).relatedConcepts && (item as any).relatedConcepts.length > 0 && (
        <div className={styles.section}>
          <div className={styles.label}>相关概念：</div>
          <div className={styles.related}>
            {(item as any).relatedConcepts.map((concept: string, index: number) => (
              <Tag key={index} color="geekblue">
                {concept}
              </Tag>
            ))}
          </div>
        </div>
      )}

      {(item as any).questions && (
        <div className={styles.section}>
          <div className={styles.label}>我的困惑：</div>
          <div className={styles.content}>{(item as any).questions}</div>
        </div>
      )}
    </Card>
  )
}

export default GlossaryCard

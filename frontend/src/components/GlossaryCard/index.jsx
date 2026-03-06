import { Card, Tag, Space, Button, Tooltip } from 'antd'
import { EditOutlined, DeleteOutlined, CalendarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import styles from './index.module.css'

const TAG_COLORS = {
  '基础概念': 'blue',
  '大模型/LLM': 'purple',
  '向量/检索': 'green',
  '工程实践': 'orange',
  'API调用': 'cyan',
  '项目实战': 'magenta',
  '其他': 'default',
}

function GlossaryCard({ item, onEdit, onDelete }) {
  const formatDate = (dateString) => {
    return dayjs(dateString).format('YYYY-MM-DD')
  }

  return (
    <Card
      className={styles.card}
      hoverable
      actions={[
        <Tooltip title="编辑">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => onEdit(item)}
          />
        </Tooltip>,
        <Tooltip title="删除">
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
        {(item.createdAt || item.created_at) && (
          <span className={styles.date}>
            <CalendarOutlined /> {formatDate(item.createdAt || item.created_at)}
          </span>
        )}
      </div>

      {item.tags && item.tags.length > 0 && (
        <div className={styles.tags}>
          <Space wrap size="small">
            {item.tags.map(tag => (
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

      {item.analogy && (
        <div className={styles.section}>
          <div className={styles.label}>通俗比喻：</div>
          <div className={styles.content}>{item.analogy}</div>
        </div>
      )}

      {item.usage && (
        <div className={styles.section}>
          <div className={styles.label}>用途：</div>
          <div className={styles.content}>{item.usage}</div>
        </div>
      )}

      {item.relatedConcepts && item.relatedConcepts.length > 0 && (
        <div className={styles.section}>
          <div className={styles.label}>相关概念：</div>
          <div className={styles.related}>
            {item.relatedConcepts.map((concept, index) => (
              <Tag key={index} color="geekblue">{concept}</Tag>
            ))}
          </div>
        </div>
      )}

      {item.questions && (
        <div className={styles.section}>
          <div className={styles.label}>我的困惑：</div>
          <div className={styles.content}>{item.questions}</div>
        </div>
      )}
    </Card>
  )
}

export default GlossaryCard

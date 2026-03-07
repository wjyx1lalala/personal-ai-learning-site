import { Card, Typography } from 'antd'

import { GlossaryManager } from '../../components'
import type { GlossaryItem, GlossaryFormData } from '../../types'
import styles from './index.module.css'

interface GlossaryPageProps {
  items: GlossaryItem[]
  loading: boolean
  onCreate: (formData: GlossaryFormData & { analogy?: string; usage?: string; relatedConcepts?: string[]; questions?: string }) => Promise<void>
  onUpdate: (id: number, formData: Partial<GlossaryFormData> & { analogy?: string; usage?: string; relatedConcepts?: string[]; questions?: string }) => Promise<void>
  onDelete: (id: number) => Promise<void>
}

function GlossaryPage({ items, loading, onCreate, onUpdate, onDelete }: GlossaryPageProps) {
  return (
    <div className={styles.page}>
      <Card className={styles.heroCard}>
        <Typography.Title level={4} className={styles.title} style={{ marginBottom: 6 }}>
          术语词云 / 术语本
        </Typography.Title>
        <Typography.Paragraph className={styles.desc}>
          学习过程中遇到的新概念可以随时记录在这里。推荐每个术语都补充一句话定义、通俗比喻和自己的疑问。
        </Typography.Paragraph>
      </Card>

      <GlossaryManager
        items={items}
        loading={loading}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
    </div>
  )
}

export default GlossaryPage

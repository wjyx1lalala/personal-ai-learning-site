import { Button, Card, Input, Typography } from 'antd'

import type { WeeklyReviewDraft } from '../../../../types'
import styles from './index.module.css'

interface WeeklyReviewCardProps {
  weekKey: string
  reviewDraft: WeeklyReviewDraft
  savingReview: boolean
  setReviewDraft: React.Dispatch<React.SetStateAction<WeeklyReviewDraft>>
  onSave: () => void
}

function WeeklyReviewCard({ weekKey, reviewDraft, savingReview, setReviewDraft, onSave }: WeeklyReviewCardProps) {
  return (
    <Card title={`本周回顾 · ${weekKey}`} className={styles.panelCard}>
      <Typography.Text>本周学习总结</Typography.Text>
      <Input.TextArea
        rows={4}
        value={reviewDraft.summary_md}
        onChange={(event) => setReviewDraft((prev) => ({ ...prev, summary_md: event.target.value }))}
        placeholder="这周整体学了什么？理解最深的几个点是什么？"
        style={{ marginTop: 8, marginBottom: 14 }}
      />

      <Typography.Text>本周收获</Typography.Text>
      <Input.TextArea
        rows={3}
        value={reviewDraft.wins}
        onChange={(event) => setReviewDraft((prev) => ({ ...prev, wins: event.target.value }))}
        placeholder="例如：完成了知识库检索、第一次跑通模型回答。"
        style={{ marginTop: 8, marginBottom: 14 }}
      />

      <Typography.Text>卡点 / 阻碍</Typography.Text>
      <Input.TextArea
        rows={3}
        value={reviewDraft.blockers}
        onChange={(event) => setReviewDraft((prev) => ({ ...prev, blockers: event.target.value }))}
        placeholder="例如：embedding 模型配置不稳定，Prompt 评估还没建立系统方法。"
        style={{ marginTop: 8, marginBottom: 14 }}
      />

      <Typography.Text>下周聚焦</Typography.Text>
      <Input.TextArea
        rows={3}
        value={reviewDraft.next_focus}
        onChange={(event) => setReviewDraft((prev) => ({ ...prev, next_focus: event.target.value }))}
        placeholder="例如：把 RAG 的 chunking 策略做一轮对比实验。"
        style={{ marginTop: 8, marginBottom: 16 }}
      />

      <Button type="primary" loading={savingReview} onClick={onSave}>
        保存本周回顾
      </Button>
    </Card>
  )
}

export default WeeklyReviewCard

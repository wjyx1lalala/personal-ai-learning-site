import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { Card, Col, List, Progress, Row, Skeleton, Statistic, Table, Typography } from 'antd'

import { useStats } from '../../hooks/useStats'
import { EMPTY_REVIEW_DRAFT, LEVEL_COLUMNS, PRIORITY_COLUMNS } from './constants'
import type { WeeklyReviewDraft } from '../../types'
import { WeeklyReviewCard } from './components'
import styles from './index.module.css'

function ProgressPage() {
  const { stats, dashboard, weeklyReview, weekKey, loading, savingReview, saveWeeklyReview } = useStats()
  const [reviewDraft, setReviewDraft] = useState<WeeklyReviewDraft>(EMPTY_REVIEW_DRAFT)

  useEffect(() => {
    if (!weeklyReview) return
    setReviewDraft({
      summary_md: weeklyReview.summary_md || '',
      wins: weeklyReview.wins || '',
      blockers: weeklyReview.blockers || '',
      next_focus: weeklyReview.next_focus || '',
    })
  }, [weeklyReview])

  if (loading || !stats) {
    return <Skeleton active paragraph={{ rows: 10 }} />
  }

  return (
    <div className={styles.page}>
      <Card className={styles.heroCard} style={{ marginBottom: 20 }}>
        <Typography.Title level={4} className={styles.heroTitle} style={{ marginBottom: 8 }}>
          学习进度总览
        </Typography.Title>
        <Typography.Paragraph className={styles.heroDesc}>
          这里按模块、层级和优先级汇总你的整体学习节奏，帮助你协调时间投入。
        </Typography.Paragraph>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12} xl={6}>
          <Card className={styles.metricCard}>
            <Statistic title="一级模块总数" value={(stats as any).totalModules} />
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className={styles.metricCard}>
            <Statistic title="已完成模块" value={(stats as any).completedModules} />
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className={styles.metricCard}>
            <Statistic title="进行中模块" value={(stats as any).inProgressModules} />
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className={styles.metricCard}>
            <Statistic title="完成率" value={Number((stats as any).completionRate)} suffix="%" precision={1} />
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className={styles.metricCard}>
            <Statistic title="真实学习时长" value={Number((stats as any).actualLoggedTime?.totalHours || 0)} suffix="h" precision={1} />
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className={styles.metricCard}>
            <Statistic title="本周学习时长" value={Number((stats as any).actualLoggedTime?.thisWeekHours || 0)} suffix="h" precision={1} />
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className={styles.metricCard}>
            <Statistic title="学习记录数" value={(stats as any).actualLoggedTime?.sessionCount || 0} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 4 }}>
        <Col xs={24} xl={12}>
          <Card title="推荐总学习时长" className={styles.panelCard}>
            <Typography.Text>
              {Math.round((stats as any).totalHours?.min || 0)} - {Math.round((stats as any).totalHours?.max || 0)} 小时
            </Typography.Text>
            <Progress percent={Number((stats as any).completionRate || 0)} strokeColor="#36cfc9" style={{ marginTop: 16 }} />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title="已完成学习时长" className={styles.panelCard}>
            <Typography.Text>
              {Math.round((stats as any).completedHours?.min || 0)} - {Math.round((stats as any).completedHours?.max || 0)} 小时
            </Typography.Text>
            <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
              这里按当前已标记完成的学习单元累计估算，方便你观察自己的节奏。
            </Typography.Paragraph>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 4 }}>
        <Col xs={24} xl={12}>
          <Card title="按层级统计" className={styles.panelCard}>
            <Table
              className={styles.tableWrap}
              rowKey="level"
              pagination={false}
              columns={LEVEL_COLUMNS}
              dataSource={(stats as any).statsByLevel}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card title="按优先级统计" className={styles.panelCard}>
            <Table
              className={styles.tableWrap}
              rowKey="priority"
              pagination={false}
              columns={PRIORITY_COLUMNS}
              dataSource={(stats as any).statsByPriority}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 4 }}>
        <Col xs={24} xl={12}>
          <WeeklyReviewCard
            weekKey={weekKey}
            reviewDraft={reviewDraft}
            savingReview={savingReview}
            setReviewDraft={setReviewDraft}
            onSave={() => saveWeeklyReview(reviewDraft)}
          />
        </Col>

        <Col xs={24} xl={12}>
          <Card title="最近学习记录" className={styles.panelCard}>
            <List
              locale={{ emptyText: '还没有学习记录' }}
              dataSource={dashboard.recentSessions}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    title={`${item.unit_code} ${item.unit_title}`}
                    description={`${dayjs(item.studied_at).format('YYYY-MM-DD')} · ${item.duration_minutes} 分钟${item.note ? ` · ${item.note}` : ''}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default ProgressPage

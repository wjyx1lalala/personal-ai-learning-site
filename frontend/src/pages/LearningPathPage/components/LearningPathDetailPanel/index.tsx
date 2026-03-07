import dayjs from 'dayjs'
import ReactMarkdown from 'react-markdown'
import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  List,
  Progress,
  Row,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd'
import { ClockCircleOutlined, DeleteOutlined, LinkOutlined, SaveOutlined } from '@ant-design/icons'

import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../constants'
import type { LearningUnit, LearningTreeNode, LearningResource, LearningSession } from '../../../../types'
import styles from './index.module.css'

interface LearningPathDetailPanelProps {
  unitId: number | null
  loadingUnit: boolean
  selectedUnit: LearningUnit | null
  selectedStatus?: { label: string; value: string; color?: string }
  selectedPriority?: { label: string; value: string; color?: string }
  dependencyNames: LearningTreeNode[]
  statusDraft: string
  priorityDraft: string
  progressDraft: number
  summaryDraft: string
  saving: boolean
  setStatusDraft: (status: string) => void
  setPriorityDraft: (priority: string) => void
  setProgressDraft: (progress: number) => void
  setSummaryDraft: (summary: string) => void
  onSaveMeta: () => Promise<void>
  onSaveSummary: () => Promise<void>
  onOpenSessionModal: () => void
  onOpenResourceModal: () => void
  onDeleteSession: (sessionId: number) => Promise<void>
  onDeleteResource: (resourceId: number) => Promise<void>
  onNavigateDependency: (unitId: number) => void
}

function LearningPathDetailPanel({
  unitId,
  loadingUnit,
  selectedUnit,
  selectedStatus,
  selectedPriority,
  dependencyNames,
  statusDraft,
  priorityDraft,
  progressDraft,
  summaryDraft,
  saving,
  setStatusDraft,
  setPriorityDraft,
  setProgressDraft,
  setSummaryDraft,
  onSaveMeta,
  onSaveSummary,
  onOpenSessionModal,
  onOpenResourceModal,
  onDeleteSession,
  onDeleteResource,
  onNavigateDependency,
}: LearningPathDetailPanelProps) {
  if (!unitId || loadingUnit) {
    return (
      <Card className={styles.detailCard}>
        <Empty description="正在加载学习单元详情" />
      </Card>
    )
  }

  if (!selectedUnit) {
    return (
      <Card className={styles.detailCard}>
        <Empty description="请选择一个学习单元查看详情" />
      </Card>
    )
  }

  return (
    <Space direction="vertical" size={20} className={styles.stack}>
      <Card className={styles.detailCard}>
        <Space direction="vertical" size={12} className={styles.stack}>
          <div className={styles.headingRow}>
            <div>
              <Typography.Text className={styles.unitCode}>{selectedUnit.code}</Typography.Text>
              <Typography.Title level={3} className={styles.unitTitle}>
                {selectedUnit.title}
              </Typography.Title>
            </div>
            <Space wrap>
              <Tag color={selectedStatus?.color}>{selectedStatus?.label}</Tag>
              <Tag color={selectedPriority?.color}>{selectedPriority?.label}</Tag>
              <Tag color="geekblue">{(selectedUnit as any).category}</Tag>
            </Space>
          </div>

          <Typography.Paragraph className={styles.description}>
            {selectedUnit.description}
          </Typography.Paragraph>

          <Row gutter={[12, 12]}>
            <Col xs={24} md={8}>
              <Card size="small" className={styles.metricCard}>
                <Typography.Text type="secondary">预计投入</Typography.Text>
                <Typography.Title level={4} className={styles.metricValue}>
                  {(selectedUnit as any).est_hours_min} - {(selectedUnit as any).est_hours_max} 小时
                </Typography.Title>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card size="small" className={styles.metricCard}>
                <Typography.Text type="secondary">当前进度</Typography.Text>
                <Progress percent={progressDraft} strokeColor="#36cfc9" style={{ marginTop: 8 }} />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card size="small" className={styles.metricCard}>
                <Typography.Text type="secondary">累计实学</Typography.Text>
                <Typography.Title level={4} className={styles.metricValue}>
                  {(((selectedUnit as any).sessionStats?.totalMinutes || 0) / 60).toFixed(1)} 小时
                </Typography.Title>
              </Card>
            </Col>
          </Row>
        </Space>
      </Card>

      <Card
        className={styles.detailCard}
        title="学习状态"
        extra={
          <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={onSaveMeta}>
            保存状态
          </Button>
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Typography.Text type="secondary">学习状态</Typography.Text>
            <Select
              value={statusDraft}
              onChange={setStatusDraft}
              options={STATUS_OPTIONS}
              className={styles.fullWidth}
              style={{ marginTop: 8 }}
            />
          </Col>
          <Col xs={24} md={8}>
            <Typography.Text type="secondary">优先级</Typography.Text>
            <Select
              value={priorityDraft}
              onChange={setPriorityDraft}
              options={PRIORITY_OPTIONS}
              className={styles.fullWidth}
              style={{ marginTop: 8 }}
            />
          </Col>
          <Col xs={24} md={8}>
            <Typography.Text type="secondary">完成百分比</Typography.Text>
            <Input
              type="number"
              min={0}
              max={100}
              value={progressDraft}
              onChange={(event) => setProgressDraft(Number(event.target.value))}
              className={styles.fullWidth}
              style={{ marginTop: 8 }}
            />
          </Col>
        </Row>

        {dependencyNames.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <Typography.Text type="secondary">需要先学习</Typography.Text>
            <div className={styles.dependencies}>
              {dependencyNames.map((dependency) => (
                <Tag
                  key={dependency.id}
                  color="cyan"
                  className={styles.clickableTag}
                  onClick={() => onNavigateDependency(dependency.id)}
                >
                  {dependency.code} {dependency.title}
                </Tag>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card
        className={styles.detailCard}
        title="我的学习总结（Markdown）"
        extra={
          <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={onSaveSummary}>
            保存总结
          </Button>
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Input.TextArea
              rows={14}
              value={summaryDraft}
              onChange={(event) => setSummaryDraft(event.target.value)}
              placeholder="记录你的学习理解、踩坑、例子、待补充的问题。支持 Markdown。"
            />
          </Col>
          <Col xs={24} lg={12}>
            <div className={styles.markdownPreview}>
              {summaryDraft ? (
                <ReactMarkdown>{summaryDraft}</ReactMarkdown>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="还没有写学习总结" />
              )}
            </div>
          </Col>
        </Row>
      </Card>

      <Card
        className={styles.detailCard}
        title="学习日志 / 时间记录"
        extra={
          <Button icon={<ClockCircleOutlined />} onClick={onOpenSessionModal}>
            记录本次学习
          </Button>
        }
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 12 }}>
          <Col xs={24} md={8}>
            <Card size="small" className={styles.metricCard}>
              <Typography.Text type="secondary">累计学习次数</Typography.Text>
              <Typography.Title level={4} className={styles.metricValue}>
                {(selectedUnit as any).sessionStats?.sessionCount || 0}
              </Typography.Title>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card size="small" className={styles.metricCard}>
              <Typography.Text type="secondary">累计投入时长</Typography.Text>
              <Typography.Title level={4} className={styles.metricValue}>
                {(((selectedUnit as any).sessionStats?.totalMinutes || 0) / 60).toFixed(1)}h
              </Typography.Title>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card size="small" className={styles.metricCard}>
              <Typography.Text type="secondary">前置知识点</Typography.Text>
              <Typography.Title level={4} className={styles.metricValue}>
                {dependencyNames.length}
              </Typography.Title>
            </Card>
          </Col>
        </Row>

        <List
          locale={{ emptyText: '还没有学习记录，建议每次学完都记一条。' }}
          dataSource={selectedUnit.sessions || []}
          renderItem={(session: LearningSession) => (
            <List.Item
              actions={[
                <Button
                  key="delete"
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => onDeleteSession(session.id)}
                >
                  删除
                </Button>,
              ]}
            >
              <List.Item.Meta
                title={`${dayjs(session.studied_at).format('YYYY-MM-DD')} · ${session.duration_minutes} 分钟`}
                description={session.note || '未填写本次学习备注'}
              />
            </List.Item>
          )}
        />
      </Card>

      <Card
        className={styles.detailCard}
        title="关联学习资料"
        extra={
          <Button icon={<LinkOutlined />} onClick={onOpenResourceModal}>
            添加资料
          </Button>
        }
      >
        <List
          locale={{ emptyText: '还没有关联学习资料' }}
          dataSource={selectedUnit.resources || []}
          renderItem={(resource: LearningResource) => (
            <List.Item
              actions={[
                resource.url ? (
                  <a key="open" href={resource.url} target="_blank" rel="noreferrer">
                    打开链接
                  </a>
                ) : null,
                <Button
                  key="delete"
                  type="link"
                  danger
                  onClick={() => onDeleteResource(resource.id)}
                >
                  删除
                </Button>,
              ].filter(Boolean)}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <span>{resource.title}</span>
                    <Tag>{resource.type}</Tag>
                  </Space>
                }
                description={resource.note || '暂无备注'}
              />
            </List.Item>
          )}
        />
      </Card>
    </Space>
  )
}

export default LearningPathDetailPanel

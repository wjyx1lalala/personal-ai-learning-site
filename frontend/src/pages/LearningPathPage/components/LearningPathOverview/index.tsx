import { Card, Col, Row, Statistic } from 'antd'

import styles from './index.module.css'

interface Overview {
  moduleCount: number
  topicCount: number
  completionRate: number
  totalHoursMin: number
  totalHoursMax: number
}

interface LearningPathOverviewProps {
  overview: Overview
}

function LearningPathOverview({ overview }: LearningPathOverviewProps) {
  return (
    <Row gutter={[16, 16]} className={styles.summaryRow}>
      <Col xs={24} md={12} xl={6}>
        <Card className={styles.summaryCard}>
          <Statistic title="一级模块" value={overview.moduleCount} />
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card className={styles.summaryCard}>
          <Statistic title="知识点总数" value={overview.topicCount} />
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card className={styles.summaryCard}>
          <Statistic title="完成率" value={overview.completionRate} suffix="%" />
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card className={styles.summaryCard}>
          <Statistic title="预计总投入" value={`${overview.totalHoursMin}-${overview.totalHoursMax}h`} />
        </Card>
      </Col>
    </Row>
  )
}

export default LearningPathOverview

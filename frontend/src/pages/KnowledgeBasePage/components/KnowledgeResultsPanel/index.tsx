import { Alert, Button, Card, Col, Empty, Row, Space, Tag, Typography } from 'antd'
import { BulbOutlined, RobotOutlined } from '@ant-design/icons'

import type { KnowledgeSearchResult } from '../../../../types'
import styles from './index.module.css'

interface KnowledgeResultsPanelProps {
  results: KnowledgeSearchResult[]
  answer?: string
  answerMode?: 'idle' | 'llm' | 'fallback'
  answerWarning?: string
  references: Array<{ chunkId: string; refId: number }>
  retrievalMode: 'embedding' | 'keyword'
  selectedReference?: { chunkId: string; refId: number }
  selectedResult?: KnowledgeSearchResult
  draftAnswer?: string
  selectedResultId?: string
  setSelectedResultId: (id: string) => void
}

function KnowledgeResultsPanel({
  results,
  answer,
  answerMode = 'idle',
  answerWarning,
  references,
  retrievalMode,
  selectedReference,
  selectedResult,
  draftAnswer,
  selectedResultId,
  setSelectedResultId,
}: KnowledgeResultsPanelProps) {
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} xxl={13}>
        <Card className={styles.resultCard} title="检索摘要" extra={<BulbOutlined />}>
          {results.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="检索后，这里会生成一份结构化摘要草稿" />
          ) : (
            <>
              <div className={styles.answerIntro}>
                已命中 <strong>{results.length}</strong> 个相关片段。下面是基于前几个结果整理的检索摘要草稿，你可以据此继续写总结，或后续再接模型生成完整回答。
              </div>
              <div className={styles.answerDraft}>{draftAnswer}</div>
            </>
          )}
        </Card>
      </Col>

      <Col xs={24} xxl={11}>
        <Card className={styles.resultCard} title="生成答案与引用">
          {results.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="检索结果会显示在这里" />
          ) : (
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              {answer ? (
                <div className={styles.answerPanel}>
                  <div className={styles.answerHeader}>
                    <Space>
                      <RobotOutlined />
                      <span>回答模式</span>
                    </Space>
                    <Tag color={answerMode === 'llm' ? 'success' : answerMode === 'fallback' ? 'warning' : 'default'}>
                      {answerMode === 'llm' ? '模型生成' : answerMode === 'fallback' ? '摘要降级' : '未生成'}
                    </Tag>
                  </div>
                  {answerWarning ? (
                    <Alert
                      showIcon
                      type={answerMode === 'llm' ? 'info' : 'warning'}
                      message={answerWarning}
                      className={styles.answerAlert}
                    />
                  ) : null}
                  <div className={styles.answerMeta}>
                    <Tag color={retrievalMode === 'embedding' ? 'cyan' : 'gold'}>
                      {retrievalMode === 'embedding' ? '基于语义检索' : '基于关键词检索'}
                    </Tag>
                  </div>
                  <div className={styles.answerGenerated}>{answer}</div>
                  {references.length > 0 ? (
                    <div className={styles.referenceList}>
                      <Typography.Text className={styles.referenceTitle}>答案引用</Typography.Text>
                      <Space wrap>
                        {references.map((reference) => (
                          <Button
                            key={reference.chunkId}
                            size="small"
                            type={selectedReference?.chunkId === reference.chunkId ? 'primary' : 'default'}
                            onClick={() => setSelectedResultId(reference.chunkId)}
                          >
                            资料{reference.refId}
                          </Button>
                        ))}
                      </Space>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className={styles.sourceTabs}>
                {results.map((result, index) => (
                  <Button
                    key={result.id}
                    size="small"
                    type={selectedResultId === result.id ? 'primary' : 'default'}
                    onClick={() => setSelectedResultId(result.id)}
                  >
                    结果 {index + 1}
                  </Button>
                ))}
              </div>

              {selectedResult ? (
                <div className={styles.referencePanel}>
                  <div className={styles.metaRow}>
                    <Tag color="cyan">{selectedResult.document_title}</Tag>
                    {selectedResult.document_source ? <Tag color="blue">{selectedResult.document_source}</Tag> : null}
                    <Tag color="purple">片段 {selectedResult.chunk_index + 1}</Tag>
                    <Tag color="geekblue">分数 {selectedResult.score}</Tag>
                  </div>
                  <div className={styles.resultContent}>{selectedResult.content}</div>
                </div>
              ) : null}
            </Space>
          )}
        </Card>
      </Col>
    </Row>
  )
}

export default KnowledgeResultsPanel

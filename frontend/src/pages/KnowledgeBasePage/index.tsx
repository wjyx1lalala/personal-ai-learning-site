import { useMemo, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Card,
  Col,
  Form,
  FormInstance,
  Input,
  List,
  Modal,
  Row,
  Skeleton,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd'
import { DeleteOutlined, FileTextOutlined, PlusOutlined } from '@ant-design/icons'

import { useKnowledgeBase } from '../../hooks/useKnowledgeBase'
import { KnowledgeResultsPanel, KnowledgeSearchPanel } from './components'
import type { KnowledgeDocument, KnowledgeSearchResult } from '../../types'
import styles from './index.module.css'

function KnowledgeBasePage() {
  const { message } = AntdApp.useApp()
  const {
    documents,
    results,
    message: searchMessage,
    answer,
    answerMode,
    answerWarning,
    references,
    retrievalMode,
    embeddingStats,
    capabilities,
    loadingDocuments,
    searching,
    answering,
    reindexing,
    submitting,
    addDocument,
    removeDocument,
    ask,
    generateAnswer,
    rebuildIndex,
  } = useKnowledgeBase()
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedResultId, setSelectedResultId] = useState<string | null>(null)
  const [form] = Form.useForm()

  const selectedResult = useMemo<KnowledgeSearchResult | undefined>(() => {
    if (!results.length) return undefined
    return results.find((item) => item.id === selectedResultId) || results[0]
  }, [results, selectedResultId])

  const selectedReference = useMemo(() => {
    if (!references.length) return undefined
    const matched = references.find((item) => item.chunkId === selectedResultId)
    return matched || references[0]
  }, [references, selectedResultId])

  const draftAnswer = useMemo(() => {
    if (!results.length) return ''

    return results
      .slice(0, 3)
      .map((item, index) => `要点 ${index + 1}：${item.content.trim()}`)
      .join('\n\n')
  }, [results])

  const handleCreateDocument = async () => {
    const values = await form.validateFields()
    await addDocument(values as Omit<KnowledgeDocument, 'id' | 'created_at' | 'updated_at'>)
    message.success(`知识资料"${values.title}"已加入知识库`)
    form.resetFields()
    setModalOpen(false)
  }

  const handleSearch = async () => {
    if (!query.trim()) {
      message.warning('请输入你想检索的问题')
      return
    }

    await ask(query)
    setSelectedResultId(null)
  }

  const handleGenerateAnswer = async () => {
    if (!query.trim()) {
      message.warning('请先输入一个问题')
      return
    }

    await generateAnswer(query)
    setSelectedResultId(null)
  }

  const handleDelete = async (id: number) => {
    await removeDocument(id)
    message.success('知识资料已删除')
  }

  const handleReindex = async () => {
    const data = await rebuildIndex()
    if ((data as any).warning) {
      message.warning((data as any).warning)
    } else {
      message.success(`索引重建完成：${(data as any).embeddedChunks} 个片段已生成向量`)
    }
  }

  return (
    <div className={styles.page}>
      <Card className={styles.heroCard} style={{ marginBottom: 20 }}>
        <Typography.Title level={4} className={styles.title} style={{ marginBottom: 6 }}>
          知识库 / RAG 工作台
        </Typography.Title>
        <Typography.Paragraph className={styles.desc}>
          这里更像你的本地 AI 检索工作台：左侧管理资料库，右侧进行问题检索、查看摘要和引用片段。当前版本先完成"检索 + 引用"，后续可以直接接模型生成答案。
        </Typography.Paragraph>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={8}>
          <Card className={styles.panelCard}>
            <Statistic title="当前检索模式" value={retrievalMode === 'embedding' ? '语义检索' : '关键词检索'} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className={styles.panelCard}>
            <Statistic title="已向量化片段" value={embeddingStats.embeddedChunks || 0} suffix={`/ ${embeddingStats.totalChunks || 0}`} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className={styles.panelCard}>
            <div className={styles.reindexBlock}>
              <div>
                <Typography.Text strong>语义索引</Typography.Text>
                <Typography.Paragraph className={styles.helper} style={{ marginTop: 6, marginBottom: 0 }}>
                  配置 embedding 后可重建全部向量索引。
                </Typography.Paragraph>
              </div>
              <Button onClick={handleReindex} loading={reindexing}>
                重建索引
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          <Card className={styles.panelCard}>
            <Statistic title="模型回答能力" value={capabilities.llmConfigured ? '已配置' : '未配置'} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card className={styles.panelCard}>
            <Statistic title="Embedding 能力" value={capabilities.embeddingConfigured ? '已配置' : '未配置'} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={8}>
          <Card
            className={styles.panelCard}
            title="资料库"
            extra={
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                添加资料
              </Button>
            }
          >
            {loadingDocuments ? (
              <Skeleton active paragraph={{ rows: 8 }} />
            ) : (
              <List
                locale={{ emptyText: '还没有知识资料，先添加几篇学习笔记或文档吧。' }}
                dataSource={documents}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button
                        key="delete"
                        type="link"
                        danger
                        icon={<DeleteOutlined />}
                        loading={submitting}
                        onClick={() => handleDelete(item.id)}
                      >
                        删除
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <FileTextOutlined />
                          <span>{item.title}</span>
                        </Space>
                      }
                      description={
                        <Space wrap>
                          {item.source ? <Tag color="blue">{item.source}</Tag> : null}
                          <Tag color="cyan">{(item as any).chunkCount} 个片段</Tag>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} xl={16}>
          <KnowledgeSearchPanel
            query={query}
            searching={searching}
            answering={answering}
            searchMessage={searchMessage}
            setQuery={setQuery}
            onSearch={handleSearch}
            onGenerateAnswer={handleGenerateAnswer}
          />

          <div style={{ marginTop: 16 }}>
            <KnowledgeResultsPanel
              results={results}
              answer={answer}
              answerMode={answerMode}
              answerWarning={answerWarning}
              references={references}
              retrievalMode={retrievalMode}
              selectedReference={selectedReference}
              selectedResult={selectedResult}
              draftAnswer={draftAnswer}
              selectedResultId={selectedResultId || selectedResult?.id}
              setSelectedResultId={setSelectedResultId}
            />
          </div>
        </Col>
      </Row>

      <Modal
        title="添加知识资料"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleCreateDocument}
        okText="保存"
        confirmLoading={submitting}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="资料标题" rules={[{ required: true, message: '请输入资料标题' }]}>
            <Input placeholder="例如：RAG 学习笔记" />
          </Form.Item>
          <Form.Item name="source" label="来源">
            <Input placeholder="例如：OpenAI Docs / 自己的笔记 / 某篇文章" />
          </Form.Item>
          <Form.Item name="content" label="资料内容" rules={[{ required: true, message: '请输入资料内容' }]}>
            <Input.TextArea
              rows={12}
              placeholder="粘贴你的学习笔记、文章摘录或整理后的资料内容。系统会自动切分成多个知识片段。"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default KnowledgeBasePage

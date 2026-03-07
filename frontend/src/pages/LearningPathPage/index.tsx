import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { App as AntdApp, Col, Form, FormInstance, Row, Skeleton } from 'antd'

import { useLearningTree } from '../../hooks/useLearningTree'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './constants'
import {
  LearningPathDetailPanel,
  LearningPathModals,
  LearningPathOverview,
  LearningPathTreePanel,
} from './components'
import styles from './index.module.css'
import { filterTree, findFirstNodeId, flattenNodes } from './utils'

function LearningPathPage() {
  const { message } = AntdApp.useApp()
  const navigate = useNavigate()
  const { unitId } = useParams<{ unitId?: string }>()
  const unitIdNum = unitId ? parseInt(unitId, 10) : null
  const {
    tree,
    dependencyNames,
    loadingTree,
    loadingUnit,
    saveStatus,
    saveSummary,
    selectedUnit,
    saving,
    createResource,
    createSession,
    removeResource,
    removeSession,
  } = useLearningTree(unitIdNum)
  const [statusDraft, setStatusDraft] = useState('not_started')
  const [priorityDraft, setPriorityDraft] = useState('normal')
  const [progressDraft, setProgressDraft] = useState(0)
  const [summaryDraft, setSummaryDraft] = useState('')
  const [resourceModalOpen, setResourceModalOpen] = useState(false)
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [resourceForm] = Form.useForm()
  const [sessionForm] = Form.useForm()

  useEffect(() => {
    if (!unitIdNum && tree.length > 0) {
      const firstNodeId = findFirstNodeId(tree)
      if (firstNodeId) navigate(`/learning-path/${firstNodeId}`, { replace: true })
    }
  }, [navigate, tree, unitIdNum])

  useEffect(() => {
    if (!selectedUnit) return
    setStatusDraft(selectedUnit.status)
    setPriorityDraft(selectedUnit.priority)
    setProgressDraft((selectedUnit as any).progress_percent || 0)
    setSummaryDraft((selectedUnit as any).user_summary_md || '')
  }, [selectedUnit])

  const filteredTree = useMemo(
    () => filterTree(tree, searchText, statusFilter, priorityFilter),
    [tree, searchText, statusFilter, priorityFilter],
  )
  const selectedStatus = STATUS_OPTIONS.find((item) => item.value === selectedUnit?.status)
  const selectedPriority = PRIORITY_OPTIONS.find((item) => item.value === selectedUnit?.priority)
  const flatTree = useMemo(() => flattenNodes(tree), [tree])
  const overview = useMemo(() => {
    const moduleCount = flatTree.filter((item) => (item as any).level === 'module').length
    const topicCount = flatTree.filter((item) => (item as any).level === 'topic').length
    const completedCount = flatTree.filter((item) => item.status === 'completed').length
    const totalHoursMin = flatTree.reduce((sum, item) => sum + ((item as any).est_hours_min || 0), 0)
    const totalHoursMax = flatTree.reduce((sum, item) => sum + ((item as any).est_hours_max || 0), 0)

    return {
      moduleCount,
      topicCount,
      completionRate: flatTree.length ? Math.round((completedCount / flatTree.length) * 100) : 0,
      totalHoursMin: Math.round(totalHoursMin),
      totalHoursMax: Math.round(totalHoursMax),
    }
  }, [flatTree])

  const handleSaveMeta = async () => {
    await saveStatus({
      status: statusDraft as 'not_started' | 'in_progress' | 'completed',
      priority: priorityDraft as 'high' | 'normal' | 'low',
      progressPercent: progressDraft,
    } as any)
    message.success('学习状态已更新')
  }

  const handleSaveSummary = async () => {
    await saveSummary(summaryDraft)
    message.success('学习总结已保存')
  }

  const handleAddResource = async () => {
    const values = await resourceForm.validateFields()
    await createResource(values as any)
    message.success('学习资料已添加')
    resourceForm.resetFields()
    setResourceModalOpen(false)
  }

  const handleDeleteResource = async (resourceId: number) => {
    await removeResource(resourceId)
    message.success('学习资料已删除')
  }

  const handleAddSession = async () => {
    const values = await sessionForm.validateFields()
    await createSession(values as any)
    message.success('学习记录已保存')
    sessionForm.resetFields()
    setSessionModalOpen(false)
  }

  const handleDeleteSession = async (sessionId: number) => {
    await removeSession(sessionId)
    message.success('学习记录已删除')
  }

  return (
    <div className={styles.page}>
      <LearningPathOverview overview={overview} />

      <Row gutter={[20, 20]}>
        <Col xs={24} xl={8}>
          <LearningPathTreePanel
            loadingTree={loadingTree}
            filteredTree={filteredTree}
            unitId={unitIdNum}
            searchText={searchText}
            statusFilter={statusFilter}
            priorityFilter={priorityFilter}
            setSearchText={setSearchText}
            setStatusFilter={setStatusFilter}
            setPriorityFilter={setPriorityFilter}
            onSelect={(selectedId) => navigate(`/learning-path/${selectedId}`)}
          />
        </Col>

        <Col xs={24} xl={16}>
          {loadingUnit && unitIdNum && !selectedUnit ? (
            <Skeleton active paragraph={{ rows: 14 }} />
          ) : (
            <LearningPathDetailPanel
              unitId={unitIdNum}
              loadingUnit={loadingUnit}
              selectedUnit={selectedUnit}
              selectedStatus={selectedStatus}
              selectedPriority={selectedPriority}
              dependencyNames={dependencyNames}
              statusDraft={statusDraft}
              priorityDraft={priorityDraft}
              progressDraft={progressDraft}
              summaryDraft={summaryDraft}
              saving={saving}
              setStatusDraft={setStatusDraft}
              setPriorityDraft={setPriorityDraft}
              setProgressDraft={setProgressDraft}
              setSummaryDraft={setSummaryDraft}
              onSaveMeta={handleSaveMeta}
              onSaveSummary={handleSaveSummary}
              onOpenSessionModal={() => setSessionModalOpen(true)}
              onOpenResourceModal={() => setResourceModalOpen(true)}
              onDeleteSession={handleDeleteSession}
              onDeleteResource={handleDeleteResource}
              onNavigateDependency={(selectedId) => navigate(`/learning-path/${selectedId}`)}
            />
          )}
        </Col>
      </Row>

      <LearningPathModals
        resourceModalOpen={resourceModalOpen}
        sessionModalOpen={sessionModalOpen}
        resourceForm={resourceForm}
        sessionForm={sessionForm}
        onCloseResourceModal={() => setResourceModalOpen(false)}
        onCloseSessionModal={() => setSessionModalOpen(false)}
        onAddResource={handleAddResource}
        onAddSession={handleAddSession}
        saving={saving}
      />
    </div>
  )
}

export default LearningPathPage

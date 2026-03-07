import { Badge, Card, Empty, Input, Select, Skeleton, Space, Tree, Typography } from 'antd'
import { FilterOutlined, SearchOutlined } from '@ant-design/icons'
import type { DataNode } from 'antd/es/tree'

import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../constants'
import type { LearningTreeNode } from '../../../../types'
import styles from './index.module.css'

function buildTreeData(nodes: LearningTreeNode[]): DataNode[] {
  return nodes.map((node) => ({
    key: node.id,
    title: (
      <div className={styles.treeTitle}>
        <span className={styles.treeCode}>{node.code}</span>
        <span className={styles.treeLabel}>{node.title}</span>
        <Badge
          status={
            node.status === 'completed'
              ? 'success'
              : node.status === 'in_progress'
                ? 'processing'
                : 'default'
          }
        />
      </div>
    ),
    children: buildTreeData(node.children || []),
  }))
}

interface LearningPathTreePanelProps {
  loadingTree: boolean
  filteredTree: LearningTreeNode[]
  unitId: number | null
  searchText: string
  statusFilter: string
  priorityFilter: string
  setSearchText: (text: string) => void
  setStatusFilter: (filter: string) => void
  setPriorityFilter: (filter: string) => void
  onSelect: (unitId: number) => void
}

function LearningPathTreePanel({
  loadingTree,
  filteredTree,
  unitId,
  searchText,
  statusFilter,
  priorityFilter,
  setSearchText,
  setStatusFilter,
  setPriorityFilter,
  onSelect,
}: LearningPathTreePanelProps) {
  const treeData = buildTreeData(filteredTree)

  return (
    <Card className={styles.sideCard} title="学习地图">
      <Typography.Paragraph type="secondary">
        按照模块 → 子模块 → 知识点逐层推进。低优先级不代表不重要，而是可以阶段性后置。
      </Typography.Paragraph>

      <Space direction="vertical" size={12} className={styles.filterPanel}>
        <Input
          allowClear
          value={searchText}
          prefix={<SearchOutlined />}
          placeholder="搜索模块名、编号或描述"
          onChange={(event) => setSearchText(event.target.value)}
        />

        <Space size={10} wrap className={styles.filterRow}>
          <FilterOutlined className={styles.filterIcon} />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: '全部状态', value: 'all' },
              ...STATUS_OPTIONS,
            ]}
            className={styles.filterSelect}
          />
          <Select
            value={priorityFilter}
            onChange={setPriorityFilter}
            options={[
              { label: '全部优先级', value: 'all' },
              ...PRIORITY_OPTIONS,
            ]}
            className={styles.filterSelect}
          />
        </Space>
      </Space>

      {loadingTree ? (
        <Skeleton active paragraph={{ rows: 10 }} />
      ) : filteredTree.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前筛选条件下没有匹配的学习单元" />
      ) : (
        <Tree
          treeData={treeData}
          selectedKeys={unitId ? [unitId] : []}
          defaultExpandAll
          className={styles.tree}
          onSelect={(keys) => {
            if (keys[0]) onSelect(keys[0] as number)
          }}
        />
      )}
    </Card>
  )
}

export default LearningPathTreePanel

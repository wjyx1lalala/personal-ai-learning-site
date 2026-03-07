import type { LearningTreeNode } from '../../types'

export function flattenNodes(nodes: LearningTreeNode[], bucket: LearningTreeNode[] = []): LearningTreeNode[] {
  nodes.forEach((node) => {
    bucket.push(node)
    if (node.children?.length) {
      flattenNodes(node.children, bucket)
    }
  })
  return bucket
}

function matchesFilter(
  node: LearningTreeNode,
  searchText: string,
  statusFilter: string,
  priorityFilter: string
): boolean {
  const normalizedSearch = searchText.trim().toLowerCase()
  const matchesSearch =
    !normalizedSearch ||
    node.title.toLowerCase().includes(normalizedSearch) ||
    node.code.toLowerCase().includes(normalizedSearch) ||
    node.description?.toLowerCase().includes(normalizedSearch)
  const matchesStatus = statusFilter === 'all' || node.status === statusFilter
  const matchesPriority = priorityFilter === 'all' || node.priority === priorityFilter

  return matchesSearch && matchesStatus && matchesPriority
}

export function filterTree(
  nodes: LearningTreeNode[],
  searchText: string,
  statusFilter: string,
  priorityFilter: string
): LearningTreeNode[] {
  return nodes
    .map((node) => {
      const children = filterTree(node.children || [], searchText, statusFilter, priorityFilter)
      const matched = matchesFilter(node, searchText, statusFilter, priorityFilter)
      if (!matched && children.length === 0) return null

      return {
        ...node,
        children,
      }
    })
    .filter((node): node is LearningTreeNode => node !== null)
}

export function findFirstNodeId(nodes: LearningTreeNode[]): number | null {
  for (const node of nodes) {
    if (node.children?.length) {
      return node.children[0]?.children?.[0]?.id || node.children[0]?.id || node.id
    }
    return node.id
  }

  return null
}

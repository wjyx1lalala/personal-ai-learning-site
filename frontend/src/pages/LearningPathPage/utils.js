export function flattenNodes(nodes, bucket = []) {
  nodes.forEach((node) => {
    bucket.push(node)
    if (node.children?.length) {
      flattenNodes(node.children, bucket)
    }
  })
  return bucket
}

function matchesFilter(node, searchText, statusFilter, priorityFilter) {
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

export function filterTree(nodes, searchText, statusFilter, priorityFilter) {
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
    .filter(Boolean)
}

export function findFirstNodeId(nodes) {
  for (const node of nodes) {
    if (node.children?.length) {
      return node.children[0]?.children?.[0]?.id || node.children[0]?.id || node.id
    }
    return node.id
  }

  return null
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  addLearningResource,
  createLearningSession,
  deleteLearningSession,
  deleteLearningResource,
  fetchLearningTree,
  fetchLearningUnit,
  updateLearningUnitStatus,
  updateLearningUnitSummary,
} from '../services/api'
import type { LearningTreeNode, LearningUnit, LearningResource, LearningSession, UpdateStatusPayload } from '../types'

function flattenTree(nodes: LearningTreeNode[], map = new Map<number, LearningTreeNode>()): Map<number, LearningTreeNode> {
  nodes.forEach((node) => {
    map.set(node.id, node)
    if (node.children?.length) {
      flattenTree(node.children, map)
    }
  })
  return map
}

export function useLearningTree(selectedUnitId: number | null) {
  const [tree, setTree] = useState<LearningTreeNode[]>([])
  const [selectedUnit, setSelectedUnit] = useState<LearningUnit | null>(null)
  const [loadingTree, setLoadingTree] = useState(true)
  const [loadingUnit, setLoadingUnit] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadTree = useCallback(async () => {
    setLoadingTree(true)
    try {
      const data = await fetchLearningTree()
      setTree(data)
    } finally {
      setLoadingTree(false)
    }
  }, [])

  useEffect(() => {
    loadTree()
  }, [loadTree])

  const unitMap = useMemo(() => flattenTree(tree), [tree])

  const loadUnit = useCallback(async () => {
    if (!selectedUnitId) {
      setSelectedUnit(null)
      return
    }

    setLoadingUnit(true)
    try {
      const data = await fetchLearningUnit(selectedUnitId)
      setSelectedUnit(data)
    } finally {
      setLoadingUnit(false)
    }
  }, [selectedUnitId])

  useEffect(() => {
    loadUnit()
  }, [loadUnit])

  const dependencyNames = useMemo(() => {
    if (!selectedUnit?.dependencies) return []
    return selectedUnit.dependencies
      .map((dependencyId) => unitMap.get(dependencyId))
      .filter((node): node is LearningTreeNode => node !== undefined)
  }, [selectedUnit, unitMap])

  const saveStatus = useCallback(
    async (payload: UpdateStatusPayload) => {
      if (!selectedUnitId) return
      setSaving(true)
      try {
        await updateLearningUnitStatus(selectedUnitId, payload)
        await Promise.all([loadTree(), loadUnit()])
      } finally {
        setSaving(false)
      }
    },
    [loadTree, loadUnit, selectedUnitId],
  )

  const saveSummary = useCallback(
    async (summary: string) => {
      if (!selectedUnitId) return
      setSaving(true)
      try {
        await updateLearningUnitSummary(selectedUnitId, summary)
        await loadUnit()
      } finally {
        setSaving(false)
      }
    },
    [loadUnit, selectedUnitId],
  )

  const createResource = useCallback(
    async (payload: Omit<LearningResource, 'id' | 'created_at'>) => {
      if (!selectedUnitId) return
      setSaving(true)
      try {
        await addLearningResource(selectedUnitId, payload)
        await loadUnit()
      } finally {
        setSaving(false)
      }
    },
    [loadUnit, selectedUnitId],
  )

  const removeResource = useCallback(
    async (resourceId: number) => {
      if (!selectedUnitId) return
      setSaving(true)
      try {
        await deleteLearningResource(selectedUnitId, resourceId)
        await loadUnit()
      } finally {
        setSaving(false)
      }
    },
    [loadUnit, selectedUnitId],
  )

  const createSession = useCallback(
    async (payload: Omit<LearningSession, 'id' | 'created_at'>) => {
      if (!selectedUnitId) return
      setSaving(true)
      try {
        await createLearningSession({
          unitId: selectedUnitId,
          ...payload,
        } as any)
        await loadUnit()
      } finally {
        setSaving(false)
      }
    },
    [loadUnit, selectedUnitId],
  )

  const removeSession = useCallback(
    async (sessionId: number) => {
      setSaving(true)
      try {
        await deleteLearningSession(sessionId)
        await loadUnit()
      } finally {
        setSaving(false)
      }
    },
    [loadUnit],
  )

  return {
    tree,
    unitMap,
    selectedUnit,
    dependencyNames,
    loadingTree,
    loadingUnit,
    saving,
    reloadTree: loadTree,
    saveStatus,
    saveSummary,
    createResource,
    removeResource,
    createSession,
    removeSession,
  }
}

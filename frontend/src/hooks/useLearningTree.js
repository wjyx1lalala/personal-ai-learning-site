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

function flattenTree(nodes, map = new Map()) {
  nodes.forEach((node) => {
    map.set(node.id, node)
    if (node.children?.length) {
      flattenTree(node.children, map)
    }
  })
  return map
}

export function useLearningTree(selectedUnitId) {
  const [tree, setTree] = useState([])
  const [selectedUnit, setSelectedUnit] = useState(null)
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
      .filter(Boolean)
  }, [selectedUnit, unitMap])

  const saveStatus = useCallback(
    async (payload) => {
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
    async (summary) => {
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
    async (payload) => {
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
    async (resourceId) => {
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
    async (payload) => {
      if (!selectedUnitId) return
      setSaving(true)
      try {
        await createLearningSession({
          unitId: selectedUnitId,
          ...payload,
        })
        await loadUnit()
      } finally {
        setSaving(false)
      }
    },
    [loadUnit, selectedUnitId],
  )

  const removeSession = useCallback(
    async (sessionId) => {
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

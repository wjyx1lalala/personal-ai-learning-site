import { useCallback, useEffect, useState } from 'react'
import {
  createGlossary,
  deleteGlossary,
  fetchGlossary,
  updateGlossary,
} from '../services/api'
import type { GlossaryItem, GlossaryFormData } from '../types'

export function useGlossary() {
  const [items, setItems] = useState<GlossaryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const loadGlossary = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchGlossary()
      setItems(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadGlossary()
  }, [loadGlossary])

  const createItem = useCallback(async (payload: GlossaryFormData) => {
    setSubmitting(true)
    try {
      const created = await createGlossary(payload)
      setItems((prev) => [created, ...prev])
      return created
    } finally {
      setSubmitting(false)
    }
  }, [])

  const updateItem = useCallback(async (id: number, payload: Partial<GlossaryFormData>) => {
    setSubmitting(true)
    try {
      const updated = await updateGlossary(id, payload)
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
      return updated
    } finally {
      setSubmitting(false)
    }
  }, [])

  const deleteItem = useCallback(async (id: number) => {
    setSubmitting(true)
    try {
      await deleteGlossary(id)
      setItems((prev) => prev.filter((item) => item.id !== id))
    } finally {
      setSubmitting(false)
    }
  }, [])

  return {
    items,
    loading,
    submitting,
    reload: loadGlossary,
    createItem,
    updateItem,
    deleteItem,
  }
}

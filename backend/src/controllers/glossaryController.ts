import * as glossaryModel from '../models/glossaryModel.js'
import type { ExpressRequest, ExpressResponse } from '../types/index.js'

export function getGlossary(_req: ExpressRequest, res: ExpressResponse): void {
  try {
    const items = glossaryModel.getAllGlossaryItems()
    res.json(items)
  } catch (error) {
    console.error('获取术语列表失败:', error)
    res.status(500).json({ error: '获取术语列表失败' })
  }
}

export function createGlossary(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const item = req.body

    if (!item.term) {
      res.status(400).json({ error: '术语名称不能为空' })
      return
    }

    const newItem = glossaryModel.createGlossaryItem(item)
    res.status(201).json(newItem)
  } catch (error) {
    console.error('创建术语失败:', error)
    res.status(500).json({ error: '创建术语失败' })
  }
}

export function updateGlossary(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { id } = req.params
    const item = req.body

    if (!item.term) {
      res.status(400).json({ error: '术语名称不能为空' })
      return
    }

    const updatedItem = glossaryModel.updateGlossaryItem(id, item)
    if (!updatedItem) {
      res.status(404).json({ error: '术语不存在' })
      return
    }

    res.json(updatedItem)
  } catch (error) {
    console.error('更新术语失败:', error)
    res.status(500).json({ error: '更新术语失败' })
  }
}

export function deleteGlossary(req: ExpressRequest, res: ExpressResponse): void {
  try {
    const { id } = req.params

    const success = glossaryModel.deleteGlossaryItem(id)
    if (!success) {
      res.status(404).json({ error: '术语不存在' })
      return
    }

    res.json({ success: true })
  } catch (error) {
    console.error('删除术语失败:', error)
    res.status(500).json({ error: '删除术语失败' })
  }
}

import * as glossaryModel from '../models/glossaryModel.js'

export function getGlossary(req, res) {
  try {
    const items = glossaryModel.getAllGlossaryItems()
    res.json(items)
  } catch (error) {
    console.error('获取术语列表失败:', error)
    res.status(500).json({ error: '获取术语列表失败' })
  }
}

export function createGlossary(req, res) {
  try {
    const item = req.body

    if (!item.term) {
      return res.status(400).json({ error: '术语名称不能为空' })
    }

    const newItem = glossaryModel.createGlossaryItem(item)
    res.status(201).json(newItem)
  } catch (error) {
    console.error('创建术语失败:', error)
    res.status(500).json({ error: '创建术语失败' })
  }
}

export function updateGlossary(req, res) {
  try {
    const { id } = req.params
    const item = req.body

    if (!item.term) {
      return res.status(400).json({ error: '术语名称不能为空' })
    }

    const updatedItem = glossaryModel.updateGlossaryItem(id, item)
    if (!updatedItem) {
      return res.status(404).json({ error: '术语不存在' })
    }

    res.json(updatedItem)
  } catch (error) {
    console.error('更新术语失败:', error)
    res.status(500).json({ error: '更新术语失败' })
  }
}

export function deleteGlossary(req, res) {
  try {
    const { id } = req.params

    const success = glossaryModel.deleteGlossaryItem(id)
    if (!success) {
      return res.status(404).json({ error: '术语不存在' })
    }

    res.json({ success: true })
  } catch (error) {
    console.error('删除术语失败:', error)
    res.status(500).json({ error: '删除术语失败' })
  }
}

import express from 'express'
import { getGlossary, createGlossary, updateGlossary, deleteGlossary } from '../controllers/glossaryController.js'

const router = express.Router()

// 获取所有术语
router.get('/', getGlossary)

// 创建术语
router.post('/', createGlossary)

// 更新术语
router.put('/:id', updateGlossary)

// 删除术语
router.delete('/:id', deleteGlossary)

export default router

import express from 'express'
import {
  answerWithKnowledge,
  createKnowledgeDocumentWithEmbedding,
  deleteKnowledgeDocument,
  getKnowledgeDocuments,
  getKnowledgeStatus,
  reindexKnowledge,
  searchKnowledge,
} from '../controllers/knowledgeController.js'

const router = express.Router()

router.get('/status', getKnowledgeStatus)
router.get('/documents', getKnowledgeDocuments)
router.post('/documents', createKnowledgeDocumentWithEmbedding)
router.delete('/documents/:id', deleteKnowledgeDocument)
router.post('/reindex', reindexKnowledge)
router.post('/search', searchKnowledge)
router.post('/answer', answerWithKnowledge)

export default router

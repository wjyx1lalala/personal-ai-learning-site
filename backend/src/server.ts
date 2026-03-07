import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { initDatabase } from './db/schema.js'
import { seedLearningPath } from './db/seed.js'
import learningUnitsRoutes from './routes/learningUnits.js'
import glossaryRoutes from './routes/glossary.js'
import knowledgeRoutes from './routes/knowledge.js'
import learningLogRoutes from './routes/learningLog.js'
import statsRoutes from './routes/stats.js'

const app = express()
const PORT = 4000

// 中间件
app.use(cors())
app.use(express.json())

// 初始化数据库
initDatabase()
seedLearningPath()

// 路由
app.use('/api/learning-units', learningUnitsRoutes)
app.use('/api/glossary', glossaryRoutes)
app.use('/api/knowledge', knowledgeRoutes)
app.use('/api/learning-log', learningLogRoutes)
app.use('/api/stats', statsRoutes)

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'AI Learning Backend is running' })
})

app.listen(PORT, () => {
  console.log(`🚀 后端服务运行在 http://localhost:${PORT}`)
})

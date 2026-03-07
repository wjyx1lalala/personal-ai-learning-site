import { DatabaseSync } from 'node:sqlite'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 数据库文件路径（在backend目录下）
const dbPath = path.join(__dirname, '../../database.db')
const db = new DatabaseSync(dbPath)

// 启用外键约束
db.exec('PRAGMA foreign_keys = ON')

export default db

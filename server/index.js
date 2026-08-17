import express from 'express'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import {
  handleHealthRequest,
  handleMoveRequest,
  handleStoriesRequest,
} from './stories-core.js'

const PORT = 8789

const app = express()

app.use(express.json())
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }
  next()
})

app.get('/api/health', handleHealthRequest)
app.post('/api/board/move', handleMoveRequest)
app.get('/api/stories', handleStoriesRequest)
app.post('/api/stories', handleStoriesRequest)

const isMain =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1])

if (isMain) {
  app.listen(PORT, () => {
    console.log(`[ai-jiraboard] dev server listening on http://localhost:${PORT}`)
  })
}

export default app
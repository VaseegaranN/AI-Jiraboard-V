import { boardReducer } from '../src/features/board/boardReducer.js'
import { openStream } from './protocol.js'
import { generateStories as generateFromTemplates } from './templates.js'
import { generateStories as generateFromOpenRouter } from './openrouter.js'

export const validateIdea = (idea) => {
  if (typeof idea !== 'string') {
    return { valid: false, error: 'idea must be a string' }
  }
  const trimmed = idea.trim()
  if (!trimmed) return { valid: false, error: 'idea is required' }
  if (trimmed.length < 3) {
    return { valid: false, error: 'idea must be at least 3 characters long' }
  }
  return { valid: true, error: null }
}

export const activeGenerator = () =>
  process.env.OPEN_ROUTER_API_KEY ? 'openrouter' : 'templates'

export const selectGenerator = () =>
  process.env.OPEN_ROUTER_API_KEY ? generateFromOpenRouter : generateFromTemplates

export const generate = (idea, opts) => selectGenerator()(idea, opts)

export const saveMove = (board, action) => {
  const rate = Math.min(1, Math.max(0, Number(process.env.MOVE_FAILURE_RATE) || 0))
  if (rate && Math.random() < rate) {
    const err = new Error('Move rejected (MOVE_FAILURE_RATE simulation)')
    err.status = 500
    throw err
  }

  if (!board || typeof board !== 'object') {
    const err = new Error('board is required')
    err.status = 400
    throw err
  }
  if (!action || typeof action !== 'object' || !action.type) {
    const err = new Error('action is required')
    err.status = 400
    throw err
  }

  try {
    return boardReducer(board, action)
  } catch (err) {
    err.status = err.status || 400
    throw err
  }
}

export const health = () => ({
  ok: true,
  generator: activeGenerator(),
  moveFailureRate: Number(process.env.MOVE_FAILURE_RATE) || 0,
  uptime: Math.round(process.uptime()),
  timestamp: new Date().toISOString(),
})

const sendJson = (res, status, data) => {
  if (res.writableEnded) return
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(data))
}

export const handleHealthRequest = (req, res) => {
  sendJson(res, 200, health())
}

export const handleMoveRequest = (req, res) => {
  try {
    const { board, action } = req.body || {}
    const updated = saveMove(board, action)
    sendJson(res, 200, { board: updated })
  } catch (err) {
    sendJson(res, err.status || 400, { error: err.message })
  }
}

export const handleStoriesRequest = async (req, res) => {
  const idea = req.method === 'GET' ? req.query?.idea : req.body?.idea
  const { valid, error } = validateIdea(idea)
  if (!valid) {
    sendJson(res, 400, { error })
    return
  }

  const stream = openStream(res)
  const controller = new AbortController()

  res.on('close', () => {
    if (!res.writableEnded) controller.abort()
  })

  try {
    const stories = await generate(idea, {
      emit: stream.emit,
      signal: controller.signal,
    })
    if (!controller.signal.aborted) {
      stream.emit({ type: 'done', count: stories.length })
    }
  } catch (err) {
    if (!controller.signal.aborted && !res.writableEnded) {
      stream.emit({ type: 'error', error: err.message })
    }
  } finally {
    stream.close()
  }
}
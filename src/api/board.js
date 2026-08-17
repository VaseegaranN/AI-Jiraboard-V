import { request } from './client.js'
import { STORAGE_KEY } from '@/features/board/boardReducer.js'

// Persists a move to /api/board/move. The server validates by replaying the
// same boardReducer against a snapshot, so we hand it the most recently
// committed board (the optimistic dispatch in useBoard has not been rendered
// or written to localStorage yet when this runs). Resolves with the response
// body; throws on any non-2xx or network failure — callers treat that as a
// failed move.
export const saveMove = async (id, to, from) => {
  let board = {}
  try {
    board = JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    // corrupt/missing storage — send an empty board, the server will 400
  }

  const response = await request('/api/board/move', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ board, action: { type: 'move', id, from, to } }),
  })

  return response.json()
}

export default saveMove

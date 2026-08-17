import { createContext, useCallback, useContext, useMemo } from 'react'
import { useBoard } from '@/features/board/useBoard.js'
import { useStoryStream } from '@/features/generate/useStoryStream.js'
import { useLocalStorage } from '@/hooks/useLocalStorage.js'
import { COLUMNS } from '@/features/board/boardReducer.js'

const HISTORY_KEY = 'jira.history.v1'
const HISTORY_LIMIT = 20

// Two contexts instead of one: the board (data + commands) and the stream
// (async lifecycle) change at very different rates and are consumed by
// different parts of the tree. In a single context, every streamed token
// would re-render the whole board and every board dispatch would re-render
// the stream — splitting them lets consumers subscribe to only what they read.

const BoardStateContext = createContext(null)
const StreamContext = createContext(null)

export function StoryboardProvider({ children }) {
  const { board, dispatch, counts, total, points, moveStory } = useBoard()
  const [history, setHistory] = useLocalStorage(HISTORY_KEY, [])

  const onStory = useCallback(
    (story) => dispatch({ type: 'addStory', ...story }),
    [dispatch],
  )

  const {
    text,
    status,
    statusMessage,
    error,
    count,
    titles,
    idea,
    start,
    stop,
    clear,
  } = useStoryStream({ onStory })

  const generate = useCallback(
    async (idea) => {
      const delivered = await start(idea)
      if (typeof delivered !== 'number') return null
      setHistory((previous) =>
        [{ idea, at: new Date().toISOString(), count: delivered }, ...previous].slice(
          0,
          HISTORY_LIMIT,
        ),
      )
      return delivered
    },
    [start, setHistory],
  )

  const clearHistory = useCallback(() => setHistory([]), [setHistory])

  const stories = useMemo(
    () => COLUMNS.flatMap((column) => board[column.id]),
    [board],
  )

  const boardValue = useMemo(
    () => ({
      board,
      dispatch,
      moveStory,
      counts,
      total,
      points,
      stories,
      history,
      clearHistory,
      // `generate` is a stable command, so exposing it here does NOT cause the
      // board context to change as the stream progresses — tokens still only
      // re-render consumers of StreamContext (the StreamBanner).
      generate,
    }),
    [board, dispatch, moveStory, counts, total, points, stories, history, clearHistory, generate],
  )

  const streamValue = useMemo(
    () => ({
      text,
      status,
      statusMessage,
      error,
      count,
      titles,
      idea,
      generate,
      stop,
      clear,
    }),
    [text, status, statusMessage, error, count, titles, idea, generate, stop, clear],
  )

  return (
    <BoardStateContext.Provider value={boardValue}>
      <StreamContext.Provider value={streamValue}>{children}</StreamContext.Provider>
    </BoardStateContext.Provider>
  )
}

export const useBoardState = () => {
  const value = useContext(BoardStateContext)
  if (!value) {
    throw new Error('useBoardState must be used inside <StoryboardProvider>')
  }
  return value
}

export const useStream = () => {
  const value = useContext(StreamContext)
  if (!value) {
    throw new Error('useStream must be used inside <StoryboardProvider>')
  }
  return value
}
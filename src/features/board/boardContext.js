import { createContext, useContext } from 'react'

export const BoardContext = createContext(null)

export const useBoardContext = () => {
  const context = useContext(BoardContext)
  if (!context) {
    throw new Error('Board parts must be rendered inside <Board>')
  }
  return context
}
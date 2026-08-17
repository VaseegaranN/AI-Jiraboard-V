import { Column } from './Column.jsx'
import { BoardContext } from './boardContext.js'

// Provides board data + commands to its Column children and lays them out.
// The columns themselves are rendered as children so the board page can wrap
// each one in its own error boundary.
export function Board({ board, onOpenStory, onMove, children }) {
  const value = { board, onOpenStory, onMove, children }

  return (
    <BoardContext.Provider value={value}>
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">{children}</div>
    </BoardContext.Provider>
  )
}

Board.Column = Column

export default Board

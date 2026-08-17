import { Outlet } from 'react-router-dom'
import { AppHeader } from '@/components/AppHeader.jsx'

// Pathless layout: every /board page gets the shared AppHeader. The route
// structure lives in App.jsx.
export function BoardLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}

export default BoardLayout

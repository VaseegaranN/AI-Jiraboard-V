import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { SquareKanban } from 'lucide-react'
import { useBoardState } from '@/state/StoryboardProvider.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { ThemeToggle } from '@/components/ThemeToggle.jsx'
import { cn } from '@/lib/utils'

const navLinkClass = ({ isActive }) =>
  cn(
    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-accent text-accent-foreground'
      : 'text-muted-foreground hover:text-foreground',
  )

// Shared header for the /board layout: brand, NavLinks, live totals and the
// health badge telling you which generator the API is using right now.
export function AppHeader() {
  const { total, points } = useBoardState()
  const [generator, setGenerator] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/health')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((health) => {
        if (!cancelled) setGenerator(health?.generator || null)
      })
      .catch(() => {
        if (!cancelled) setGenerator(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <SquareKanban className="size-5 text-primary" aria-hidden />
            <span className="text-sm font-semibold tracking-wide">Storyboard</span>
          </Link>
          <nav className="ml-2 flex items-center gap-1" aria-label="Primary">
            <NavLink to="/" end className={navLinkClass}>
              New idea
            </NavLink>
            <NavLink to="/board" className={navLinkClass}>
              Board
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <span className="hidden whitespace-nowrap sm:inline">
            {total} story{total === 1 ? '' : 's'}
          </span>
          <span className="hidden whitespace-nowrap md:inline">{points} pts</span>
          <Badge
            variant="outline"
            className="gap-1.5"
            title={generator === 'openrouter' ? 'Live via OpenRouter' : 'Built-in generator'}
          >
            <span
              className={cn(
                'size-1.5 rounded-full',
                generator === 'openrouter' ? 'bg-emerald-500' : 'bg-muted-foreground',
              )}
              aria-hidden
            />
            {generator === 'openrouter' ? 'OpenRouter' : 'Built-in'}
          </Badge>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default AppHeader

import { useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { useLocalStorage } from '@/hooks/useLocalStorage.js'
import { cn } from '@/lib/utils'

const THEME_KEY = 'jira.theme'

const resolveInitial = () => {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  } catch {
    return false
  }
}

// Class-based dark mode toggle. Persists the choice (useLocalStorage) and
// mirrors the OS scheme on first load, before a user has picked a side.
export function ThemeToggle({ className }) {
  const [dark, setDark] = useLocalStorage(THEME_KEY, resolveInitial())

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn('size-9', className)}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={() => setDark((value) => !value)}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}

export default ThemeToggle

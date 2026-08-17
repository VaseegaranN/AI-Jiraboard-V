import { useEffect, useState } from 'react'

// Reach for useLocalStorage when a value should survive a page refresh —
// persisted UI state, drafts, preferences — with a lazy read on mount and an
// automatic write-back on every change.
export const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // ignore write failures (quota exceeded, private browsing)
    }
  }, [key, value])

  return [value, setValue]
}

export default useLocalStorage
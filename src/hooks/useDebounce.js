import { useEffect, useState } from 'react'

// Reach for useDebounce when an input drives an expensive action (search,
// filter, validation) and you want it to wait until the user has paused
// typing for `ms` rather than firing on every keystroke.
export const useDebounce = (value, ms = 250) => {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])

  return debounced
}

export default useDebounce
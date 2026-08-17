import { useCallback, useState } from 'react'

// Reach for useToggle when the UI needs a simple boolean that flips back and
// forth — panel open/closed, modal visibility, expanded cards, theme on/off.
export const useToggle = (initial = false) => {
  const [on, setOn] = useState(Boolean(initial))

  const toggle = useCallback(() => setOn((value) => !value), [])

  return [on, toggle]
}

export default useToggle
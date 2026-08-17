import { useCallback, useEffect, useRef, useState } from 'react'
import { streamStories } from '../../api/streamStories.js'

// Reach for useStoryStream when a generate panel needs live state from the
// streaming /api/stories endpoint: accumulating text, per-story titles, and a
// start/stop lifecycle driven by user input.
export const useStoryStream = ({ onStory } = {}) => {
  const [text, setText] = useState('')
  const [status, setStatus] = useState('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const [error, setError] = useState(null)
  const [count, setCount] = useState(0)
  const [titles, setTitles] = useState([])
  const [idea, setIdea] = useState(null)

  // A ref, not state: the controller is created inside start(), read by
  // stop() and the unmount cleanup, and must never itself trigger a re-render.
  const controllerRef = useRef(null)

  const onStoryRef = useRef(onStory)
  onStoryRef.current = onStory

  const stop = useCallback(() => {
    controllerRef.current?.abort()
  }, [])

  const clear = useCallback(() => {
    setText('')
    setStatus('idle')
    setStatusMessage('')
    setError(null)
    setCount(0)
    setTitles([])
    setIdea(null)
  }, [])

  const start = useCallback(
    async (nextIdea) => {
      stop()

      const controller = new AbortController()
      controllerRef.current = controller

      setIdea(nextIdea)
      setText('')
      setCount(0)
      setTitles([])
      setStatus('streaming')
      setStatusMessage('Generating stories…')
      setError(null)

      const delivered = []

      const onMessage = (message) => {
        switch (message.type) {
          case 'token':
            // Functional update: callbacks fire many times between renders, so
            // reading stale `text` would drop chunks; `prev` always sees the latest.
            setText((prev) => prev + message.token)
            break
          case 'story':
            setCount((prev) => prev + 1)
            setTitles((prev) => [...prev, message.story.title])
            delivered.push(message.story)
            onStoryRef.current?.(message.story)
            break
          case 'done':
            setCount(message.count)
            setStatus('done')
            setStatusMessage(`Generated ${message.count} stories`)
            break
          case 'error':
            setStatus('error')
            setStatusMessage(message.error)
            setError(message.error)
            break
          default:
            break
        }
      }

      try {
        await streamStories(nextIdea, { onMessage, signal: controller.signal })
        if (!controller.signal.aborted) {
          setStatus('done')
          setStatusMessage(`Generated ${delivered.length} stories`)
        }
      } catch (cause) {
        if (cause?.name === 'AbortError') {
          return null // deliberate cancel, not an error
        }
        setStatus('error')
        setStatusMessage(cause.message)
        setError(cause.message)
      }

      return delivered.length
    },
    [stop],
  )

  useEffect(() => () => controllerRef.current?.abort(), [])

  return { text, status, statusMessage, error, count, titles, idea, start, stop, clear }
}

export default useStoryStream
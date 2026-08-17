import { request } from './client.js'

// POSTs /api/stories and replays each complete NDJSON record through onMessage.
export const streamStories = async (idea, { onMessage, signal } = {}) => {
  const response = await request('/api/stories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idea }),
    signal,
  })

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (signal?.aborted) break

    buffer += decoder.decode(value, { stream: true })

    // Reassemble complete NDJSON records from arbitrary chunk boundaries: a
    // single fetch frame can carry several records, one record, or a record
    // split across two frames. We split on "\n" and "pop" the trailing (possibly
    // incomplete) piece back into the buffer so JSON.parse only ever sees whole
    // lines. JSON.parse(chunk) directly on each raw frame would be a bug: a
    // record cut mid-way across frames would fail to parse on its first half,
    // and the rest of that frame would be silently dropped.
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed) continue
      onMessage(JSON.parse(trimmed))
    }
  }
}

export default streamStories
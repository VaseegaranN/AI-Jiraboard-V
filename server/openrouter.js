import { toStory } from './protocol.js'

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'

const MODELS = [
  'meta-llama/llama-3.3-70b-instruct:free',
  'deepseek/deepseek-r1:free',
  'google/gemma-3-27b-it:free',
  'microsoft/phi-3.5-mini-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
]

let modelCursor = 0

const buildPrompt = (idea) =>
  `You are a senior agile coach. The product idea is: "${idea}. Generate 6 to 7 user stories that between them cover: the happy path, input validation, failure handling, empty/loading states, accessibility, analytics, and an edge case. Respond with ONLY valid JSON objects, one story per line, no markdown fences, and no extra prose. Each object must be exactly this shape: {"title": string, "description": string, "points": number}.`

const requestCompletion = (prompt, model, signal) =>
  fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPEN_ROUTER_API_KEY}`,
      'HTTP-Referer': process.env.SITE_URL || 'http://localhost:8789',
      'X-Title': 'AI Jira Board',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      stream: true,
      temperature: 0.7,
      response_format: { type: 'json_object' },
    }),
    signal,
  })

const fetchWithFallback = async (prompt, signal) => {
  let lastError = null
  for (let attempt = 0; attempt < MODELS.length; attempt += 1) {
    const model = MODELS[(modelCursor + attempt) % MODELS.length]
    try {
      const res = await requestCompletion(prompt, model, signal)
      if (!res.ok) {
        const body = await res.text().catch(() => '')
        throw new Error(`OpenRouter ${res.status} (${model}): ${body.slice(0, 200)}`)
      }
      modelCursor = (modelCursor + attempt) % MODELS.length
      return { model, res }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      lastError = err
    }
  }
  throw lastError || new Error('All OpenRouter models failed')
}

async function* streamDeltas(res, signal) {
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  for (;;) {
    if (signal?.aborted) throw new DOMException('The operation was aborted', 'AbortError')
    const { done, value } = await reader.read()
    if (done) break
    if (signal?.aborted) throw new DOMException('The operation was aborted', 'AbortError')

    buffer += decoder.decode(value, { stream: true })
    let newlineIndex
    while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newlineIndex).trim()
      buffer = buffer.slice(newlineIndex + 1)
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (data === '[DONE]') return
      if (!data) continue

      let parsed
      try {
        parsed = JSON.parse(data)
      } catch {
        continue
      }
      const delta = parsed.choices?.[0]?.delta?.content
      if (typeof delta === 'string' && delta) yield delta
    }
  }
}

const findObjectEnd = (str, start) => {
  let depth = 0
  let inString = false
  let escaped = false
  for (let i = start; i < str.length; i += 1) {
    const ch = str[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) return i
    }
  }
  return -1
}

export const extractCompleteObjects = (payload) => {
  const objects = []
  let consumed = 0
  let scan = 0

  while (scan < payload.length) {
    const open = payload.indexOf('{', scan)
    if (open === -1) break
    const end = findObjectEnd(payload, open)
    if (end === -1) break

    const slice = payload.slice(open, end + 1)
    try {
      objects.push(JSON.parse(slice))
      consumed = end + 1
      scan = end + 1
    } catch {
      scan = open + 1
    }
  }

  return { objects, rest: payload.slice(consumed) }
}

export async function generateStories(idea, { emit = () => {}, signal } = {}) {
  const prompt = buildPrompt(idea)
  const { model, res } = await fetchWithFallback(prompt, signal)
  const streamId = `stream-${Math.random().toString(36).slice(2, 10)}`
  const stories = []

  emit({ type: 'meta', generator: 'openrouter', model })

  let payload = ''

  try {
    for await (const delta of streamDeltas(res, signal)) {
      emit({ type: 'token', storyId: streamId, field: 'story', token: delta })
      payload += delta

      const { objects, rest } = extractCompleteObjects(payload)
      payload = rest
      for (const raw of objects) {
        const story = toStory(raw)
        stories.push(story)
        emit({ type: 'story', story })
      }
    }

    const { objects } = extractCompleteObjects(payload)
    for (const raw of objects) {
      const story = toStory(raw)
      stories.push(story)
      emit({ type: 'story', story })
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw new Error(`OpenRouter stream failed: ${err.message}`)
  }

  return stories
}
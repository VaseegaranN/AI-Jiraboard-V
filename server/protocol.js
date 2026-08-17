export const openStream = (res) => {
  res.setHeader('Content-Type', 'application/x-ndjson')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()

  let ended = false

  const emit = (message) => {
    if (ended || res.writableEnded) return
    res.write(`${JSON.stringify(message)}\n`)
  }

  const close = () => {
    if (ended || res.writableEnded) return
    ended = true
    res.end()
  }

  return { emit, close }
}

export const toStory = (raw) => {
  const source = raw && typeof raw === 'object' ? raw : {}
  const title = String(source.title ?? '').trim()
  const description = String(source.description ?? source.desc ?? '').trim()
  const points = Number(source.points)

  return {
    id: source.id
      ? String(source.id)
      : `story-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    description,
    points: Number.isFinite(points) ? Math.min(13, Math.max(1, Math.round(points))) : 2,
  }
}
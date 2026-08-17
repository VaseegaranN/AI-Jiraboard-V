const BASE_URL = import.meta.env.VITE_API_URL ?? ''

const readErrorMessage = (plain) => {
  try {
    const parsed = JSON.parse(plain)
    return parsed?.error || parsed?.message || plain
  } catch {
    return plain
  }
}

// Shared fetch wrapper: resolves with the Response, throws a readable Error on
// any non-2xx or network failure.
export const request = async (path, options = {}) => {
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, options)
  } catch (cause) {
    throw new Error(`Network error while requesting ${path}: ${cause?.message || 'unknown cause'}`)
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    const detail = readErrorMessage(body)
    throw new Error(
      `Request failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ''}`,
    )
  }

  return response
}

export default request
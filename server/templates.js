import { toStory } from './protocol.js'

const TOKEN_CHUNK_SIZE = 4
const TOKEN_DELAY_MS = 18

const storyId = () => `story-${Math.random().toString(36).slice(2, 10)}`

const sleep = (ms, signal) =>
  new Promise((resolve) => {
    if (signal?.aborted) return resolve()
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      resolve()
    }, { once: true })
  })

async function streamText({ text, storyId: sid, field, emit, signal }) {
  for (let i = 0; i < text.length; i += TOKEN_CHUNK_SIZE) {
    if (signal?.aborted) return false
    emit({ type: 'token', storyId: sid, field, token: text.slice(i, i + TOKEN_CHUNK_SIZE) })
    await sleep(TOKEN_DELAY_MS, signal)
  }
  return !signal?.aborted
}

const BLUEPRINTS = [
  {
    key: 'happy path',
    points: 3,
    title: (idea) => `As a user, I can step through the core ${idea} flow end to end`,
    desc: (idea) =>
      `The main journey works on the first try: open the app, reach ${idea}, complete it, and land on a clear success state. Acceptance: every step responds in time and the result is easy to verify.`,
  },
  {
    key: 'validation',
    points: 5,
    title: (idea) => `As a user, I get helpful feedback when my ${idea} input is invalid`,
    desc: (idea) =>
      `Invalid, incomplete, or out-of-range ${idea} input is caught before submission with inline, human-readable messages. Acceptance: fields validate on blur, submission is blocked until the form is valid, and errors are announced to screen readers.`,
  },
  {
    key: 'failure',
    points: 5,
    title: (idea) => `As a user, I can recover when ${idea} fails partway through`,
    desc: (idea) =>
      `Network and service errors during ${idea} surface a friendly message, keep my work intact, and offer a retry. Acceptance: a failed request never loses entered data and the retry path completes successfully.`,
  },
  {
    key: 'empty/loading',
    points: 2,
    title: (idea) => `As a user, I see clear empty and loading states for ${idea}`,
    desc: (idea) =>
      `Before data arrives and when there is nothing to show, the ${idea} view explains itself instead of blinking or staying blank. Acceptance: a skeleton loader shows while fetching and a friendly empty state offers a next step.`,
  },
  {
    key: 'a11y',
    points: 8,
    title: (idea) => `As a keyboard or screen-reader user, I can operate ${idea} fully`,
    desc: (idea) =>
      `Every ${idea} control is reachable by keyboard, labelled for assistive tech, and meets WCAG AA contrast and focus requirements. Acceptance: the full flow works with keyboard only and every interactive element has an accessible name.`,
  },
  {
    key: 'analytics',
    points: 3,
    title: (idea) => `As a product owner, I can measure how ${idea} is used`,
    desc: (idea) =>
      `Instrument ${idea}: track starts, completions, drop-offs, and funnel milestones without collecting personal data. Acceptance: events fire once per action, respect consent, and appear in the analytics dashboard with correct attribution.`,
  },
  {
    key: 'edge case',
    points: 8,
    title: (idea) => `As a user, ${idea} handles edge cases without breaking`,
    desc: (idea) =>
      `${idea} stays correct under extremes: very long input, rapid repeated clicks, huge result sets, and concurrent sessions. Acceptance: nothing crashes, no duplicate submissions occur, and responses stay responsive.`,
  },
]

export async function generateStories(idea, { emit = () => {}, signal } = {}) {
  emit({ type: 'meta', generator: 'templates' })

  const count = 6 + Math.floor(Math.random() * 2)
  const blueprints = [...BLUEPRINTS].sort(() => Math.random() - 0.5).slice(0, count)
  const stories = []

  for (const blueprint of blueprints) {
    if (signal?.aborted) break

    const id = storyId()
    const { title, description } = {
      title: blueprint.title(idea),
      description: blueprint.desc(idea),
    }

    const titleStreamed = await streamText({ text: title, storyId: id, field: 'title', emit, signal })
    if (!titleStreamed || signal?.aborted) break

    const descriptionStreamed = await streamText({
      text: description,
      storyId: id,
      field: 'description',
      emit,
      signal,
    })
    if (!descriptionStreamed || signal?.aborted) break

    const story = toStory({ id, title, description, points: blueprint.points })
    stories.push(story)
    emit({ type: 'story', story })
  }

  return stories
}
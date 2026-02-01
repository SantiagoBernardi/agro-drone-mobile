type CalendarCacheEntry = {
  expiresAt: number
  jobs: unknown[]
}

const cache = new Map<string, CalendarCacheEntry>()
const DEFAULT_TTL_MS = 5 * 60 * 1000

export function getCalendarCache(key: string) {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    cache.delete(key)
    return null
  }
  return entry.jobs
}

export function setCalendarCache(key: string, jobs: unknown[], ttlMs = DEFAULT_TTL_MS) {
  cache.set(key, { jobs, expiresAt: Date.now() + ttlMs })
}

export function clearCalendarCache() {
  cache.clear()
}

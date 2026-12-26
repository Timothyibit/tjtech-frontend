import { useRuntimeConfig, useStorage } from 'nitropack/runtime'

export const SNAPSHOT_KEYS = ['site', 'portfolio', 'products', 'courses', 'articles', 'faqs'] as const
export type SnapshotKey = typeof SNAPSHOT_KEYS[number]

const ENDPOINT_PATHS: Record<SnapshotKey, string> = {
  site: '/v1/site',
  portfolio: '/v1/portfolio',
  products: '/v1/products',
  articles: '/v1/articles',
  faqs: '/v1/faqs'
}

export interface SnapshotRecord<T = unknown> {
  key: SnapshotKey
  data: T
  updatedAt: string
  fetchedAtMs: number
  version: number
}

const memoryCache = new Map<SnapshotKey, SnapshotRecord>()
const inflightMap = new Map<SnapshotKey, Promise<SnapshotRecord | null>>()
const failureBackoffUntil = new Map<SnapshotKey, number>()

const STORAGE_NAMESPACE = 'snapshot'
const FAILURE_BACKOFF_MS = 120_000
const FETCH_TIMEOUT_MS = 2_500

export function isSnapshotKey(value: unknown): value is SnapshotKey {
  return typeof value === 'string' && (SNAPSHOT_KEYS as readonly string[]).includes(value)
}

function getApiBaseUrl(): string {
  const config = useRuntimeConfig()
  const base = String(config.internalApiBaseUrl || config.public.apiBaseUrl || '').trim()
  return base.replace(/\/+$/, '')
}

function getMaxAgeMs(): number {
  const config = useRuntimeConfig()
  const seconds = Number(config.snapshotMaxAgeSeconds || 900)
  return Math.max(30, Number.isFinite(seconds) ? seconds : 900) * 1000
}

async function readFromStorage(key: SnapshotKey): Promise<SnapshotRecord | null> {
  try {
    const storage = useStorage<SnapshotRecord>(STORAGE_NAMESPACE)
    const record = await storage.getItem(key)
    if (record && typeof record === 'object' && 'data' in record && 'updatedAt' in record) {
      return record
    }
  } catch {
    // Ignore storage read errors and fall back to memory/origin
  }
  return null
}

async function writeToStorage(record: SnapshotRecord): Promise<void> {
  try {
    const storage = useStorage<SnapshotRecord>(STORAGE_NAMESPACE)
    await storage.setItem(record.key, record)
  } catch {
    // Keep serving from memory if disk persistence is unavailable
  }
}

export async function refreshSnapshot(key: SnapshotKey): Promise<SnapshotRecord | null> {
  const existingInflight = inflightMap.get(key)
  if (existingInflight) return existingInflight

  const task = (async (): Promise<SnapshotRecord | null> => {
    const baseUrl = getApiBaseUrl()
    if (!baseUrl) return memoryCache.get(key) ?? null

    try {
      const data = await $fetch<unknown>(`${baseUrl}${ENDPOINT_PATHS[key]}`, {
        headers: { Accept: 'application/json' },
        timeout: FETCH_TIMEOUT_MS
      })

      if (data === undefined || data === null) {
        failureBackoffUntil.set(key, Date.now() + FAILURE_BACKOFF_MS)
        return memoryCache.get(key) ?? null
      }

      const prevVersion = memoryCache.get(key)?.version ?? 0
      const record: SnapshotRecord = {
        key,
        data,
        updatedAt: new Date().toISOString(),
        fetchedAtMs: Date.now(),
        version: prevVersion + 1
      }

      memoryCache.set(key, record)
      failureBackoffUntil.delete(key)
      await writeToStorage(record)
      return record
    } catch {
      failureBackoffUntil.set(key, Date.now() + FAILURE_BACKOFF_MS)
      return memoryCache.get(key) ?? null
    } finally {
      inflightMap.delete(key)
    }
  })()

  inflightMap.set(key, task)
  return task
}

export async function getSnapshot(key: SnapshotKey): Promise<SnapshotRecord | null> {
  const now = Date.now()
  const maxAgeMs = getMaxAgeMs()

  // 1. Hot path: serve straight from memory (0ms backend wait)
  let record = memoryCache.get(key) ?? null

  // 2. Cold memory path: hydrate from persisted Nitro snapshot storage
  if (!record) {
    record = await readFromStorage(key)
    if (record) {
      memoryCache.set(key, record)
    }
  }

  // 3. Stale-while-revalidate: serve instantly and refresh in the background
  if (record) {
    const isStale = (now - record.fetchedAtMs) > maxAgeMs
    const inBackoff = (failureBackoffUntil.get(key) ?? 0) > now
    if (isStale && !inBackoff && !inflightMap.has(key)) {
      void refreshSnapshot(key)
    }
    return record
  }

  // 4. First-ever boot with empty store: fetch once unless in short backoff
  if ((failureBackoffUntil.get(key) ?? 0) > now) {
    return null
  }

  return await refreshSnapshot(key)
}

export async function warmAllSnapshots(): Promise<void> {
  await Promise.allSettled(SNAPSHOT_KEYS.map(async (key) => {
    const stored = await readFromStorage(key)
    if (stored) {
      memoryCache.set(key, stored)
    }
    await refreshSnapshot(key)
  }))
}

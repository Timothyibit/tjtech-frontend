import { createHash, timingSafeEqual } from 'node:crypto'
import { createError, defineEventHandler, getHeader, readBody } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'
import { isSnapshotKey, refreshSnapshot, SNAPSHOT_KEYS, type SnapshotKey } from '../utils/snapshotCache'

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a, 'utf8').digest()
  const hashB = createHash('sha256').update(b, 'utf8').digest()
  return timingSafeEqual(hashA, hashB)
}

function extractSecret(event: Parameters<typeof getHeader>[0]): string {
  const headerSecret = getHeader(event, 'x-revalidate-secret')
  if (headerSecret && headerSecret.trim()) {
    return headerSecret.trim()
  }
  const auth = getHeader(event, 'authorization')
  if (auth && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim()
  }
  return ''
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const configuredSecret = String(config.revalidateSecret || '').trim()

  // Fail closed when no server-side secret is configured
  if (!configuredSecret) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Revalidation webhook is not configured'
    })
  }

  const providedSecret = extractSecret(event)
  if (!providedSecret || !constantTimeEquals(providedSecret, configuredSecret)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized'
    })
  }

  const rawBody = await readBody<{ scopes?: unknown } | null>(event).catch(() => null)
  const rawScopes = rawBody?.scopes

  let targets: SnapshotKey[]
  if (rawScopes === undefined || rawScopes === null) {
    targets = [...SNAPSHOT_KEYS]
  } else if (Array.isArray(rawScopes) && rawScopes.length > 0) {
    const requested = new Set<SnapshotKey>()
    for (const entry of rawScopes) {
      if (entry === 'all') {
        for (const k of SNAPSHOT_KEYS) requested.add(k)
      } else if (isSnapshotKey(entry)) {
        requested.add(entry)
      } else {
        throw createError({
          statusCode: 400,
          statusMessage: `Invalid revalidation scope: ${String(entry)}`
        })
      }
    }
    targets = Array.from(requested)
  } else {
    throw createError({
      statusCode: 400,
      statusMessage: 'Field "scopes" must be a non-empty array of valid snapshot keys'
    })
  }

  const refreshed: SnapshotKey[] = []
  const failed: SnapshotKey[] = []

  await Promise.all(targets.map(async (key) => {
    const result = await refreshSnapshot(key)
    if (result) {
      refreshed.push(key)
    } else {
      failed.push(key)
    }
  }))

  return {
    ok: failed.length === 0,
    refreshed,
    failed,
    timestamp: new Date().toISOString()
  }
})

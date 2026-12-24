import { createError, defineEventHandler, getRouterParam, setResponseHeader } from 'h3'
import { getSnapshot, isSnapshotKey } from '../../utils/snapshotCache'

export default defineEventHandler(async (event) => {
  const rawKey = getRouterParam(event, 'key')

  if (!isSnapshotKey(rawKey)) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Unknown snapshot key'
    })
  }

  const record = await getSnapshot(rawKey)

  setResponseHeader(event, 'Cache-Control', 'public, max-age=30, stale-while-revalidate=300')

  if (!record) {
    setResponseHeader(event, 'X-Snapshot-Status', 'empty')
    return {
      key: rawKey,
      updatedAt: null,
      version: 0,
      data: null
    }
  }

  setResponseHeader(event, 'X-Snapshot-Status', 'hit')
  setResponseHeader(event, 'X-Snapshot-Updated-At', record.updatedAt)
  return {
    key: record.key,
    updatedAt: record.updatedAt,
    version: record.version,
    data: record.data
  }
})

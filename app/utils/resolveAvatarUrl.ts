function appendCacheBust(url: string, cacheBust?: string | number | null): string {
  if (!cacheBust) return url
  const sep = url.includes('?') ? '&' : '?'
  return url.includes('v=')
    ? url.replace(/([?&])v=[^&]*/, `$1v=${encodeURIComponent(String(cacheBust))}`)
    : `${url}${sep}v=${encodeURIComponent(String(cacheBust))}`
}

function normalizeRelativeMediaPath(rawPath: string): string {
  let clean = rawPath.trim().replace(/^\/+/, '')
  if (clean.startsWith('storage/')) {
    clean = clean.slice('storage/'.length)
  } else if (clean.startsWith('api/v1/media/')) {
    clean = clean.slice('api/v1/media/'.length)
  } else if (clean.startsWith('v1/media/')) {
    clean = clean.slice('v1/media/'.length)
  }
  return clean.replace(/^\/+/, '')
}

export function resolveAvatarUrl(
  rawUrl: string | null | undefined,
  apiBaseUrl?: string,
  cacheBust?: string | number | null
): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  const lower = trimmed.toLowerCase()
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('data:text/html')) {
    return null
  }

  if (trimmed.startsWith('data:image/') || trimmed.startsWith('blob:')) {
    return trimmed
  }

  // Static frontend public assets
  if (trimmed.startsWith('/assets/')) {
    return appendCacheBust(trimmed, cacheBust)
  }

  const baseApi = (apiBaseUrl || '').replace(/\/+$/, '')

  // Rewrite any legacy proxy path into direct Laravel media endpoint
  if (trimmed.startsWith('/api/media/proxy')) {
    try {
      const dummy = new URL(trimmed, 'http://localhost')
      const innerPath = dummy.searchParams.get('path') || ''
      const clean = normalizeRelativeMediaPath(innerPath)
      if (!clean) return null
      const resolved = baseApi ? `${baseApi}/v1/media/${clean}` : `/v1/media/${clean}`
      return appendCacheBust(resolved, cacheBust)
    } catch {
      return null
    }
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed)
      const isLocalhost = ['localhost', '127.0.0.1'].includes(parsed.hostname)
      const cleanPath = parsed.pathname || ''

      // Rewrite localhost or legacy /storage/ paths on backend into Laravel CORS-safe /v1/media/{path}
      let backendOrigin = ''
      if (baseApi) {
        try {
          backendOrigin = new URL(baseApi).origin
        } catch {
          backendOrigin = ''
        }
      }

      if ((isLocalhost || (backendOrigin && parsed.origin === backendOrigin)) && cleanPath.includes('/storage/')) {
        const rel = normalizeRelativeMediaPath(cleanPath)
        const resolved = baseApi ? `${baseApi}/v1/media/${rel}` : `/v1/media/${rel}`
        return appendCacheBust(resolved, cacheBust)
      }

      if (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && !isLocalhost)) {
        return appendCacheBust(trimmed, cacheBust)
      }

      return appendCacheBust(trimmed, cacheBust)
    } catch {
      return null
    }
  }

  const rel = normalizeRelativeMediaPath(trimmed)
  if (!rel) return null
  const resolved = baseApi ? `${baseApi}/v1/media/${rel}` : `/v1/media/${rel}`
  return appendCacheBust(resolved, cacheBust)
}

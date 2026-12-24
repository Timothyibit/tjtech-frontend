import type { AuthStatus, SessionUser } from '~/composables/useUserSession'

function isSuspended(u: SessionUser | null): boolean {
  if (!u) return false
  return u.status === 'suspended' || u.status === 'banned' || u.is_active === false || u.is_active === 0
}

export default defineNuxtPlugin(async () => {
  const token = useCookie<string | null>('auth_token')
  const user = useState<SessionUser | null>('auth_user', () => null)
  const authStatus = useState<AuthStatus>('auth_status', () => 'idle')
  const verifiedAt = useState<number>('auth_verified_at', () => 0)
  const twoFactorRequired = useState<boolean>('auth_2fa_required', () => false)

  const activeToken = token.value?.trim()
  if (!activeToken) {
    authStatus.value = 'unauthenticated'
    return
  }

  const config = useRuntimeConfig()
  const baseUrl = String(config.internalApiBaseUrl || config.public.apiBaseUrl || '').replace(/\/+$/, '')
  if (!baseUrl) {
    return
  }

  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${activeToken}`
  }

  try {
    const [userRes, twoFactorRes] = await Promise.allSettled([
      $fetch<SessionUser>(`${baseUrl}/user`, {
        headers,
        retry: 0,
        timeout: 1500
      }),
      $fetch<{ enabled?: boolean, verifiedForSession?: boolean }>(`${baseUrl}/v1/user/2fa/status`, {
        headers,
        retry: 0,
        timeout: 1500
      })
    ])

    if (userRes.status === 'fulfilled') {
      const data = userRes.value
      if (data && (data.id || data.email) && !isSuspended(data)) {
        user.value = data
        verifiedAt.value = Date.now()
        authStatus.value = 'authenticated'
        if (twoFactorRes.status === 'fulfilled') {
          twoFactorRequired.value = Boolean(twoFactorRes.value?.enabled && !twoFactorRes.value?.verifiedForSession)
        } else {
          twoFactorRequired.value = false
        }
        return
      }

      token.value = null
      user.value = null
      verifiedAt.value = 0
      twoFactorRequired.value = false
      authStatus.value = 'unauthenticated'
      return
    }

    const err = userRes.reason as { statusCode?: number, response?: { status?: number } }
    const status = err?.statusCode ?? err?.response?.status
    if (status === 401 || status === 403) {
      token.value = null
      user.value = null
      verifiedAt.value = 0
      twoFactorRequired.value = false
      authStatus.value = 'unauthenticated'
    } else {
      // Leave idle so the client can retry cleanly if the backend is waking up
      authStatus.value = 'idle'
    }
  } catch {
    authStatus.value = 'idle'
  }
})

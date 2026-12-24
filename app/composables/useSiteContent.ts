import { computed } from 'vue'
import type { SiteAdminResponse, SitePayload, SiteSectionKey } from '~/types/site'
import { createDefaultSiteContent } from '~/utils/siteDefaults'

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function mergeWithDefaults(defaults: SitePayload, incoming: Partial<SitePayload> | null | undefined): SitePayload {
  const result = createDefaultSiteContent()
  if (!incoming || typeof incoming !== 'object') return result

  for (const key of Object.keys(defaults) as SiteSectionKey[]) {
    const val = incoming[key]
    if (val === undefined || val === null) continue
    if (key === 'navigation' && isPlainObject(val)) {
      const incomingItems = Array.isArray(val.items) ? val.items : []
      const looksLegacy = incomingItems.some((item) => {
        const obj = isPlainObject(item) ? item : null
        return obj?.label === 'Our Work' || obj?.to === '/pricing'
      })
      if (looksLegacy) continue
    }
    if (key === 'footer' && isPlainObject(val)) {
      const incomingCols = Array.isArray(val.columns) ? val.columns : []
      const hasLegacyLinks = incomingCols.some((col) => {
        const obj = isPlainObject(col) ? col : null
        if (!obj) return false
        if (obj.label === 'Products & Learning') return true
        return Array.isArray(obj.children) && obj.children.some(c => isPlainObject(c) && c.to === '/pricing')
      })
      if (hasLegacyLinks) continue
    }
    if (Array.isArray(val)) {
      ;(result as unknown as Record<string, unknown>)[key] = val
    } else if (isPlainObject(val) && isPlainObject(result[key])) {
      ;(result as unknown as Record<string, unknown>)[key] = {
        ...(result[key] as unknown as Record<string, unknown>),
        ...val
      }
    }
  }
  return result
}

export function useSiteContent() {
  const config = useRuntimeConfig()
  const { getStoredToken } = useUserSession()

  const defaults = createDefaultSiteContent()

  const { data: remoteData, refresh, status } = useAsyncData<Partial<SitePayload> | null>(
    'site-content-public',
    async () => {
      try {
        const res = await $fetch<{ data?: Partial<SitePayload> | null }>('/api/snapshot/site', {
          timeout: 2500
        })
        return res?.data ?? null
      } catch {
        return null
      }
    },
    {
      default: () => null,
      lazy: false,
      getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
    }
  )

  const site = computed<SitePayload>(() => mergeWithDefaults(defaults, remoteData.value))

  function authHeaders() {
    const token = getStoredToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  async function fetchAdminSite(): Promise<SiteAdminResponse> {
    const res = await $fetch<SiteAdminResponse>(`${config.public.apiBaseUrl}/v1/admin/site`, {
      headers: authHeaders()
    })
    return {
      ...res,
      sections: mergeWithDefaults(defaults, res.sections)
    }
  }

  async function saveSection<K extends SiteSectionKey>(key: K, payload: SitePayload[K]) {
    const res = await $fetch<{ message: string, section: K, payload: SitePayload[K] }>(
      `${config.public.apiBaseUrl}/v1/admin/site/${key}`,
      {
        method: 'PUT',
        headers: authHeaders(),
        body: { payload }
      }
    )
    remoteData.value = {
      ...(remoteData.value || {}),
      [key]: res.payload
    }
    return res
  }

  async function saveAllSections(sections: SitePayload) {
    const res = await $fetch<{ message: string, sections: SitePayload }>(
      `${config.public.apiBaseUrl}/v1/admin/site`,
      {
        method: 'PUT',
        headers: authHeaders(),
        body: { sections }
      }
    )
    remoteData.value = res.sections
    return res
  }

  async function resetSection(key: SiteSectionKey) {
    const res = await $fetch<{ message: string, section: SiteSectionKey, payload: SitePayload[SiteSectionKey] }>(
      `${config.public.apiBaseUrl}/v1/admin/site/reset/${key}`,
      {
        method: 'POST',
        headers: authHeaders()
      }
    )
    remoteData.value = {
      ...(remoteData.value || {}),
      [key]: res.payload
    }
    return res
  }

  return {
    site,
    status,
    refresh,
    fetchAdminSite,
    saveSection,
    saveAllSections,
    resetSection,
    createDefaultSiteContent
  }
}

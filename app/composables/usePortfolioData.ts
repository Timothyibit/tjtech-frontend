import type { PortfolioAdminResponse, PortfolioPayload, PortfolioSectionKey } from '~/types/portfolio'
import { createDefaultPortfolio } from '~/utils/portfolioDefaults'

function cloneDeep<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function mergeWithDefaults(remote: Partial<PortfolioPayload> | null | undefined): PortfolioPayload {
  const defaults = createDefaultPortfolio()
  if (!remote || typeof remote !== 'object') {
    return defaults
  }

  const keys = Object.keys(defaults) as PortfolioSectionKey[]
  const merged: PortfolioPayload = cloneDeep(defaults)

  for (const key of keys) {
    const val = remote[key]
    if (val === undefined || val === null) continue
    if (key === 'projects' && Array.isArray(val)) {
      const defaultById = new Map(defaults.projects.map(p => [p.id, p]))
      merged.projects = (val as PortfolioPayload['projects']).map((proj) => {
        const def = defaultById.get(proj.id)
        if (!def) return cloneDeep(proj)
        return {
          ...cloneDeep(def),
          ...cloneDeep(proj),
          ownershipType: proj.ownershipType || def.ownershipType,
          ownershipLabel: proj.ownershipLabel || def.ownershipLabel,
          year: proj.year || def.year,
          industry: proj.industry || def.industry,
          challenge: proj.challenge || def.challenge,
          solution: proj.solution || def.solution,
          outcome: proj.outcome || def.outcome,
          testimonialQuote: proj.testimonialQuote || def.testimonialQuote,
          testimonialAuthor: proj.testimonialAuthor || def.testimonialAuthor
        }
      })
      continue
    }
    if (Array.isArray(defaults[key])) {
      if (Array.isArray(val)) {
        ;(merged as unknown as Record<string, unknown>)[key] = cloneDeep(val)
      }
    } else if (typeof val === 'object' && !Array.isArray(val)) {
      ;(merged as unknown as Record<string, unknown>)[key] = {
        ...(defaults[key] as unknown as Record<string, unknown>),
        ...cloneDeep(val as Record<string, unknown>)
      }
    }
  }

  return merged
}

export function usePortfolioData() {
  const config = useRuntimeConfig()
  const { getToken, headerName } = useSanctumToken()

  const portfolio = useState<PortfolioPayload>('portfolio-cms-data', () => createDefaultPortfolio())
  const loaded = useState<boolean>('portfolio-cms-loaded', () => false)
  const loading = useState<boolean>('portfolio-cms-loading', () => false)

  const authHeaders = (): Record<string, string> => {
    const token = getToken()
    return {
      Accept: 'application/json',
      ...(token ? { [headerName]: token } : {})
    }
  }

  const fetchPublicPortfolio = async (force = false): Promise<PortfolioPayload> => {
    if (loaded.value && !force) {
      return portfolio.value
    }

    loading.value = true
    try {
      const res = await $fetch<{ data?: Partial<PortfolioPayload> | null }>('/api/snapshot/portfolio', {
        headers: { Accept: 'application/json' },
        timeout: 2500
      })
      if (res?.data) {
        portfolio.value = mergeWithDefaults(res.data)
        loaded.value = true
      } else if (!loaded.value) {
        portfolio.value = createDefaultPortfolio()
      }
    } catch {
      // Keep clean default snapshot if API is temporarily unreachable
      if (!loaded.value) {
        portfolio.value = createDefaultPortfolio()
      }
    } finally {
      loading.value = false
    }
    return portfolio.value
  }

  const fetchAdminPortfolio = async (): Promise<PortfolioAdminResponse> => {
    const res = await $fetch<PortfolioAdminResponse>(`${config.public.apiBaseUrl}/v1/admin/portfolio`, {
      credentials: 'include',
      headers: authHeaders()
    })
    const merged = mergeWithDefaults(res?.sections)
    portfolio.value = merged
    loaded.value = true
    return {
      sections: merged,
      customized_sections: Array.isArray(res?.customized_sections) ? res.customized_sections : [],
      allowed_sections: Array.isArray(res?.allowed_sections) ? res.allowed_sections : [],
      updated_at: res?.updated_at ?? null
    }
  }

  const savePortfolioSection = async <K extends PortfolioSectionKey>(
    section: K,
    payload: PortfolioPayload[K]
  ): Promise<PortfolioPayload[K]> => {
    const res = await $fetch<{ status: string, section: K, payload: PortfolioPayload[K] }>(
      `${config.public.apiBaseUrl}/v1/admin/portfolio/${section}`,
      {
        method: 'PUT',
        credentials: 'include',
        headers: authHeaders(),
        body: { payload }
      }
    )
    const nextPayload = res?.payload ?? cloneDeep(payload)
    ;(portfolio.value as Record<string, unknown>)[section] = cloneDeep(nextPayload)
    loaded.value = true
    return nextPayload
  }

  const saveAllPortfolio = async (sections: PortfolioPayload): Promise<PortfolioPayload> => {
    const res = await $fetch<{ status: string, sections: Partial<PortfolioPayload> }>(
      `${config.public.apiBaseUrl}/v1/admin/portfolio`,
      {
        method: 'PUT',
        credentials: 'include',
        headers: authHeaders(),
        body: { sections }
      }
    )
    portfolio.value = mergeWithDefaults(res?.sections ?? sections)
    loaded.value = true
    return portfolio.value
  }

  const resetPortfolioSection = async <K extends PortfolioSectionKey>(
    section: K
  ): Promise<PortfolioPayload[K]> => {
    const res = await $fetch<{ status: string, section: K, payload: PortfolioPayload[K] }>(
      `${config.public.apiBaseUrl}/v1/admin/portfolio/reset/${section}`,
      {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders()
      }
    )
    const defaults = createDefaultPortfolio()
    const nextPayload = res?.payload ?? defaults[section]
    ;(portfolio.value as Record<string, unknown>)[section] = cloneDeep(nextPayload)
    return nextPayload
  }

  const uploadPortfolioImage = async (file: File, folder = 'general'): Promise<string> => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('folder', folder)

    const res = await $fetch<{ status: string, url: string }>(
      `${config.public.apiBaseUrl}/v1/admin/portfolio/upload`,
      {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: formData
      }
    )
    if (!res?.url) {
      throw new Error('Image upload did not return a URL.')
    }
    return res.url
  }

  return {
    portfolio,
    loaded,
    loading,
    fetchPublicPortfolio,
    fetchAdminPortfolio,
    savePortfolioSection,
    saveAllPortfolio,
    resetPortfolioSection,
    uploadPortfolioImage,
    mergeWithDefaults
  }
}

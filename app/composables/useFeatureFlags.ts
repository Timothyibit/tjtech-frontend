export interface FeatureFlagMap {
  store_checkout: boolean
  gateway_paystack: boolean
  gateway_flutterwave: boolean
  gateway_squad: boolean
  my_products: boolean
  learn_catalog: boolean
  my_projects: boolean
  t2_training: boolean
  t3_hardware: boolean
  t4_corporate: boolean
  [key: string]: boolean
}

const DEFAULT_FLAGS: FeatureFlagMap = {
  store_checkout: true,
  gateway_paystack: true,
  gateway_flutterwave: false,
  gateway_squad: false,
  my_products: false,
  learn_catalog: false,
  my_projects: false,
  t2_training: false,
  t3_hardware: false,
  t4_corporate: false
}

export function useFeatureFlags() {
  const config = useRuntimeConfig()
  const flags = useState<FeatureFlagMap>('tjtech-feature-flags', () => ({ ...DEFAULT_FLAGS }))
  const loaded = useState<boolean>('tjtech-feature-flags-loaded', () => false)

  const fetchFlags = async (force = false) => {
    if (loaded.value && !force) {
      return flags.value
    }

    try {
      const remote = await $fetch<Partial<FeatureFlagMap>>(`${config.public.apiBaseUrl}/v1/features`, {
        headers: { Accept: 'application/json' },
        timeout: 2500
      })
      if (remote && typeof remote === 'object') {
        flags.value = { ...DEFAULT_FLAGS, ...remote }
        loaded.value = true
      }
    } catch {
      // Fail closed to safe defaults.
    }

    return flags.value
  }

  const isEnabled = (key: keyof FeatureFlagMap): boolean => Boolean(flags.value[key])

  return { flags, loaded, fetchFlags, isEnabled }
}

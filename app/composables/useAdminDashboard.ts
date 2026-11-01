import { createSharedComposable } from '@vueuse/core'

const _useAdminDashboard = () => {
  const route = useRoute()
  const router = useRouter()
  const isNotificationsSlideoverOpen = ref(false)

  defineShortcuts({
    'g-h': () => router.push('/'),
    'g-i': () => router.push('/admin/inbox'),
    'g-c': () => router.push('/admin/customers'),
    'g-s': () => router.push('/admin/settings'),
    'n': () => isNotificationsSlideoverOpen.value = !isNotificationsSlideoverOpen.value
  })

  watch(() => route.fullPath, () => {
    isNotificationsSlideoverOpen.value = false
  })

  return {
    isNotificationsSlideoverOpen
  }
}

export const useAdminDashboard = createSharedComposable(_useAdminDashboard)

<script setup lang="ts">
import { formatTimeAgo } from '@vueuse/core'
import type { Notification } from '~/types'

const config = useRuntimeConfig()
const { isNotificationsSlideoverOpen } = useAdminDashboard()
const { loggedIn, getStoredToken } = useUserSession()

const { data: notifications } = useAsyncData<Notification[]>('admin-notifications', async () => {
  if (!loggedIn.value) return []
  try {
    const token = getStoredToken()
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/notifications`, {
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include'
    })
    return Array.isArray(res) ? res : (res?.data || [])
  } catch {
    return []
  }
}, {
  server: false,
  lazy: true,
  default: () => []
})
</script>

<template>
  <USlideover
    v-model:open="isNotificationsSlideoverOpen"
    title="Notifications"
  >
    <template #body>
      <div v-if="!notifications.length" class="flex flex-col items-center justify-center py-12 text-center text-sm text-muted">
        <UIcon name="i-lucide-bell-off" class="size-8 mb-2 opacity-60" />
        <p>No notifications yet.</p>
      </div>

      <NuxtLink
        v-for="notification in notifications"
        :key="notification.id"
        :to="`/admin/inbox?id=${notification.id}`"
        class="px-3 py-2.5 rounded-md hover:bg-elevated/50 flex items-center gap-3 relative -mx-3 first:-mt-3 last:-mb-3"
      >
        <UChip
          color="error"
          :show="!!notification.unread"
          inset
        >
          <UAvatar
            v-bind="notification.sender?.avatar"
            :alt="notification.sender?.name || 'System'"
            size="md"
          />
        </UChip>

        <div class="text-sm flex-1">
          <p class="flex items-center justify-between">
            <span class="text-highlighted font-medium">{{ notification.sender?.name || 'System' }}</span>

            <time
              v-if="notification.date"
              :datetime="notification.date"
              class="text-muted text-xs"
              v-text="formatTimeAgo(new Date(notification.date))"
            />
          </p>

          <p class="text-dimmed">
            {{ notification.body }}
          </p>
        </div>
      </NuxtLink>
    </template>
  </USlideover>
</template>

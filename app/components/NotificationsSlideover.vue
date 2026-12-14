<script setup lang="ts">
import { formatTimeAgo } from '@vueuse/core'
import { watch } from 'vue'
import type { Notification } from '~/types'

const config = useRuntimeConfig()
const { isNotificationsSlideoverOpen } = useAdminDashboard()
const { loggedIn, isAdmin, getStoredToken } = useUserSession()

const { data: notifications, refresh } = useAsyncData<Notification[]>('admin-notifications', async () => {
  if (!loggedIn.value || !isAdmin.value) return []
  try {
    const token = getStoredToken()
    const res = await $fetch<unknown>(`${config.public.apiBaseUrl}/v1/admin/support/notifications`, {
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include'
    })
    return Array.isArray(res) ? res : []
  } catch {
    return []
  }
}, {
  server: false,
  lazy: true,
  default: () => []
})

watch(isNotificationsSlideoverOpen, (open) => {
  if (open) {
    refresh()
  }
})
</script>

<template>
  <USlideover
    v-model:open="isNotificationsSlideoverOpen"
    title="Support & Monitoring Alerts"
  >
    <template #body>
      <div
        v-if="!notifications.length"
        class="flex flex-col items-center justify-center py-12 text-center text-sm text-muted"
      >
        <UIcon
          name="i-lucide-bell-off"
          class="size-8 mb-2 opacity-60"
        />
        <p>No support messages or alerts yet.</p>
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
            :alt="notification.sender?.name || 'Customer'"
            size="md"
          />
        </UChip>

        <div class="text-sm flex-1 min-w-0">
          <p class="flex items-center justify-between gap-2">
            <span class="text-highlighted font-medium truncate">{{ notification.sender?.name || 'Customer' }}</span>

            <time
              v-if="notification.date"
              :datetime="notification.date"
              class="text-muted text-xs shrink-0"
              v-text="formatTimeAgo(new Date(notification.date))"
            />
          </p>

          <p class="text-dimmed line-clamp-2">
            {{ notification.body }}
          </p>
        </div>
      </NuxtLink>
    </template>
  </USlideover>
</template>

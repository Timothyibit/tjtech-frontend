<script setup lang="ts">
import { formatTimeAgo } from '@vueuse/core'
import { ref, watch } from 'vue'
import type { Notification } from '~/types'

interface BroadcastNotice {
  id: string
  sender_name: string
  title: string
  body: string
  level: 'info' | 'success' | 'warning' | 'error'
  action_label?: string | null
  action_url?: string | null
  unread: boolean
  date?: string | null
}

const config = useRuntimeConfig()
const { isNotificationsSlideoverOpen } = useAdminDashboard()
const { loggedIn, isAdmin, getStoredToken } = useUserSession()

const activeTab = ref<'support' | 'broadcasts'>('support')

function authHeaders(): Record<string, string> {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

const { data: notifications, refresh } = useAsyncData<Notification[]>('admin-notifications', async () => {
  if (!loggedIn.value || !isAdmin.value) return []
  try {
    const res = await $fetch<unknown>(`${config.public.apiBaseUrl}/v1/admin/support/notifications`, {
      headers: authHeaders(),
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

const { data: userNotices, refresh: refreshUserNotices } = useAsyncData<BroadcastNotice[]>('admin-user-notices', async () => {
  if (!loggedIn.value || !getStoredToken()) return []
  try {
    const res = await $fetch<{ notifications?: BroadcastNotice[] }>(`${config.public.apiBaseUrl}/v1/user/notifications`, {
      headers: authHeaders(),
      credentials: 'include'
    })
    return Array.isArray(res?.notifications) ? res.notifications : []
  } catch {
    return []
  }
}, {
  server: false,
  lazy: true,
  default: () => []
})

async function markNoticeRead(notice: BroadcastNotice) {
  if (!notice.unread) return
  notice.unread = false
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user/notifications/${notice.id}/read`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include'
    })
  } catch {
    void refreshUserNotices()
  }
}

watch(isNotificationsSlideoverOpen, (open) => {
  if (open) {
    void refresh()
    void refreshUserNotices()
  }
})
</script>

<template>
  <USlideover
    v-model:open="isNotificationsSlideoverOpen"
    title="Notifications & Broadcasts"
  >
    <template #header>
      <div class="flex items-center justify-between gap-2 w-full">
        <h3 class="text-base font-semibold text-highlighted">
          Notifications
        </h3>
        <UButton
          to="/admin/settings/notifications"
          label="Broadcast Notice"
          icon="i-lucide-megaphone"
          size="xs"
          color="primary"
          variant="subtle"
          @click="isNotificationsSlideoverOpen = false"
        />
      </div>
    </template>

    <template #body>
      <div class="flex items-center gap-1 p-1 rounded-lg bg-elevated/60 border border-default mb-4">
        <UButton
          label="Support Alerts"
          size="xs"
          class="flex-1 justify-center"
          :color="activeTab === 'support' ? 'primary' : 'neutral'"
          :variant="activeTab === 'support' ? 'solid' : 'ghost'"
          @click="activeTab = 'support'"
        />
        <UButton
          label="Announcements"
          size="xs"
          class="flex-1 justify-center"
          :color="activeTab === 'broadcasts' ? 'primary' : 'neutral'"
          :variant="activeTab === 'broadcasts' ? 'solid' : 'ghost'"
          @click="activeTab = 'broadcasts'"
        />
      </div>

      <template v-if="activeTab === 'support'">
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
          class="px-3 py-2.5 rounded-md hover:bg-elevated/50 flex items-center gap-3 relative -mx-3 first:-mt-1"
          @click="isNotificationsSlideoverOpen = false"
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

      <template v-else>
        <div
          v-if="!userNotices.length"
          class="flex flex-col items-center justify-center py-12 text-center text-sm text-muted"
        >
          <UIcon
            name="i-lucide-megaphone-off"
            class="size-8 mb-2 opacity-60"
          />
          <p>No broadcast announcements yet.</p>
        </div>

        <div
          v-else
          class="divide-y divide-default -mx-3"
        >
          <div
            v-for="notice in userNotices"
            :key="notice.id"
            class="px-3 py-3 hover:bg-elevated/40 cursor-pointer space-y-1"
            @click="markNoticeRead(notice)"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span
                  v-if="notice.unread"
                  class="size-2 rounded-full bg-primary shrink-0"
                />
                <span class="text-sm font-semibold text-highlighted truncate">{{ notice.title }}</span>
              </div>
              <time
                v-if="notice.date"
                :datetime="notice.date"
                class="text-xs text-muted shrink-0"
                v-text="formatTimeAgo(new Date(notice.date))"
              />
            </div>
            <p class="text-sm text-dimmed whitespace-pre-line">
              {{ notice.body }}
            </p>
          </div>
        </div>
      </template>
    </template>
  </USlideover>
</template>

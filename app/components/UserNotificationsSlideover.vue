<script setup lang="ts">
import { formatTimeAgo } from '@vueuse/core'
import { computed, onMounted, ref, watch } from 'vue'

export interface UserNotificationItem {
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
const { loggedIn, getStoredToken } = useUserSession()

const isOpen = useState<boolean>('user_notifications_slideover_open', () => false)
const items = ref<UserNotificationItem[]>([])
const unreadCount = ref(0)
const isLoading = ref(false)
const isMarkingAll = ref(false)

function authHeaders(): Record<string, string> {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

async function fetchNotifications() {
  if (!loggedIn.value || !getStoredToken()) {
    items.value = []
    unreadCount.value = 0
    return
  }

  isLoading.value = true
  try {
    const res = await $fetch<{ unreadCount?: number, notifications?: UserNotificationItem[] }>(
      `${config.public.apiBaseUrl}/v1/user/notifications`,
      {
        headers: authHeaders(),
        credentials: 'include'
      }
    )
    items.value = Array.isArray(res?.notifications) ? res.notifications : []
    unreadCount.value = Number(res?.unreadCount ?? items.value.filter(i => i.unread).length)
  } catch {
    // Keep existing items on transient failure
  } finally {
    isLoading.value = false
  }
}

async function markOneRead(item: UserNotificationItem) {
  if (!item.unread) return
  item.unread = false
  unreadCount.value = Math.max(0, unreadCount.value - 1)
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user/notifications/${item.id}/read`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include'
    })
  } catch {
    // Re-sync cleanly on error
    void fetchNotifications()
  }
}

async function markAllRead() {
  if (unreadCount.value === 0) return
  isMarkingAll.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user/notifications/read-all`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include'
    })
    items.value = items.value.map(i => ({ ...i, unread: false }))
    unreadCount.value = 0
  } finally {
    isMarkingAll.value = false
  }
}

function levelBadgeColor(level: UserNotificationItem['level']) {
  if (level === 'success') return 'success'
  if (level === 'warning') return 'warning'
  if (level === 'error') return 'error'
  return 'primary'
}

watch(isOpen, (open) => {
  if (open) {
    void fetchNotifications()
  }
})

watch(loggedIn, (isAuth) => {
  if (isAuth) {
    void fetchNotifications()
  } else {
    items.value = []
    unreadCount.value = 0
  }
})

onMounted(() => {
  if (loggedIn.value) {
    void fetchNotifications()
  }
})

const hasUnread = computed(() => unreadCount.value > 0)
</script>

<template>
  <div class="inline-flex items-center">
    <UTooltip text="Notifications">
      <UButton
        color="neutral"
        variant="ghost"
        square
        aria-label="Open notifications"
        @click="isOpen = true"
      >
        <UChip
          color="error"
          :show="hasUnread"
          inset
        >
          <UIcon
            name="i-lucide-bell"
            class="size-5 shrink-0"
          />
        </UChip>
      </UButton>
    </UTooltip>

    <USlideover
      v-model:open="isOpen"
      title="Notifications & Announcements"
    >
      <template #header>
        <div class="flex items-center justify-between gap-2 w-full">
          <div>
            <h3 class="text-base font-semibold text-highlighted">
              Notifications & Announcements
            </h3>
            <p class="text-xs text-muted">
              Messages and broadcast alerts from T-J Tech
            </p>
          </div>
          <UButton
            v-if="hasUnread"
            label="Mark all read"
            size="xs"
            color="neutral"
            variant="subtle"
            :loading="isMarkingAll"
            @click="markAllRead"
          />
        </div>
      </template>

      <template #body>
        <div
          v-if="isLoading && !items.length"
          class="space-y-3 py-4"
        >
          <USkeleton class="h-16 w-full rounded-lg" />
          <USkeleton class="h-16 w-full rounded-lg" />
        </div>

        <div
          v-else-if="!items.length"
          class="flex flex-col items-center justify-center py-12 text-center text-sm text-muted"
        >
          <UIcon
            name="i-lucide-bell-off"
            class="size-8 mb-2 opacity-60"
          />
          <p>No announcements or notifications yet.</p>
        </div>

        <div
          v-else
          class="divide-y divide-default -mx-3"
        >
          <div
            v-for="item in items"
            :key="item.id"
            class="px-3 py-3 hover:bg-elevated/40 transition-colors cursor-pointer space-y-1.5"
            @click="markOneRead(item)"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span
                  v-if="item.unread"
                  class="size-2 rounded-full bg-primary shrink-0"
                />
                <p class="text-sm font-semibold text-highlighted truncate">
                  {{ item.title }}
                </p>
                <UBadge
                  :color="levelBadgeColor(item.level)"
                  variant="subtle"
                  size="xs"
                  class="capitalize shrink-0"
                >
                  {{ item.level }}
                </UBadge>
              </div>
              <time
                v-if="item.date"
                :datetime="item.date"
                class="text-xs text-muted shrink-0"
                v-text="formatTimeAgo(new Date(item.date))"
              />
            </div>

            <p class="text-sm text-dimmed whitespace-pre-line">
              {{ item.body }}
            </p>

            <div class="flex items-center justify-between pt-1">
              <span class="text-xs text-muted">From {{ item.sender_name }}</span>
              <UButton
                v-if="item.action_url"
                :to="item.action_url"
                :label="item.action_label || 'Open'"
                size="xs"
                color="primary"
                variant="link"
                @click="isOpen = false"
              />
            </div>
          </div>
        </div>
      </template>
    </USlideover>
  </div>
</template>

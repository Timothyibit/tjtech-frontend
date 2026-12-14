<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { format } from 'date-fns'
import { breakpointsTailwind } from '@vueuse/core'
import type { Mail, SupportEventItem, SupportOverviewMetrics } from '~/types'

definePageMeta({
  layout: 'admin'
})

const config = useRuntimeConfig()
const route = useRoute()
const { getStoredToken } = useUserSession()

const tabItems = [
  { label: 'All', value: 'all' },
  { label: 'Unread', value: 'unread' },
  { label: 'Needs Agent', value: 'waiting_agent' },
  { label: 'Monitoring', value: 'monitoring' }
]
const selectedTab = ref('all')

const { data: overview, pending, refresh } = useAsyncData<{
  metrics: SupportOverviewMetrics
  conversations: Array<Record<string, unknown>>
  events: SupportEventItem[]
}>('admin-support-overview', async () => {
  try {
    const token = getStoredToken()
    return await $fetch(`${config.public.apiBaseUrl}/v1/admin/support/overview`, {
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include'
    })
  } catch {
    return {
      metrics: {
        totalConversations: 0,
        activeConversations: 0,
        waitingAgentCount: 0,
        aiHandledCount: 0,
        resolvedCount: 0,
        unreadCount: 0,
        avgAiLatencyMs: 0,
        aiSuccessCount: 0,
        aiFailureCount: 0,
        aiSuccessRate: 100
      },
      conversations: [],
      events: []
    }
  }
}, {
  server: false,
  lazy: true,
  default: () => ({
    metrics: {
      totalConversations: 0,
      activeConversations: 0,
      waitingAgentCount: 0,
      aiHandledCount: 0,
      resolvedCount: 0,
      unreadCount: 0,
      avgAiLatencyMs: 0,
      aiSuccessCount: 0,
      aiFailureCount: 0,
      aiSuccessRate: 100
    },
    conversations: [],
    events: []
  })
})

const mails = computed<Mail[]>(() => {
  const list = overview.value?.conversations || []
  return list.map((c: Record<string, unknown>) => ({
    id: String(String(c.id)),
    unread: Boolean(c.unread_by_admin),
    from: {
      name: String(c.customer_name || 'Website Visitor'),
      email: String(c.customer_email || 'Guest session'),
      avatar: undefined
    },
    subject: String(c.title || 'Support Request'),
    body: String(c.last_message || ''),
    date: String(c.last_message_at || c.created_at || new Date().toISOString()),
    channel: c.channel as 'ai_support' | 'in_app_message',
    status: c.status as 'open' | 'waiting_agent' | 'replied' | 'resolved',
    category: typeof c.category === 'string' ? c.category : undefined,
    messageCount: Number(c.message_count || 0),
    messages: Array.isArray(c.messages) ? (c.messages as Mail['messages']) : []
  }))
})

const filteredMails = computed(() => {
  if (selectedTab.value === 'unread') {
    return mails.value.filter(mail => !!mail.unread)
  }
  if (selectedTab.value === 'waiting_agent') {
    return mails.value.filter(mail => mail.status === 'waiting_agent' || mail.channel === 'in_app_message')
  }
  return mails.value
})

const selectedMail = ref<Mail | null>(null)

watch([mails, () => route.query.id], ([nextMails, qId]) => {
  if (qId) {
    const match = nextMails.find(m => String(m.id) === String(qId))
    if (match) selectedMail.value = match
  } else if (selectedMail.value) {
    const updated = nextMails.find(m => m.id === selectedMail.value?.id)
    selectedMail.value = updated || null
  }
}, { immediate: true })

const isMailPanelOpen = computed({
  get: () => !!selectedMail.value,
  set: (value: boolean) => {
    if (!value) selectedMail.value = null
  }
})

async function handleSelectMail(mail: Mail | null | undefined) {
  selectedMail.value = mail ?? null
  if (mail?.unread) {
    try {
      const token = getStoredToken()
      await $fetch(`${config.public.apiBaseUrl}/v1/admin/support/conversations/${mail.id}/status`, {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: { markRead: true }
      })
      refresh()
    } catch { /* ignore polling error */ }
  }
}

let pollTimer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  pollTimer = setInterval(() => {
    refresh()
  }, 10000)
})
onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

function eventBadgeColor(type: string) {
  switch (type) {
    case 'ai_reply_failed':
      return 'error' as const
    case 'escalated_to_human':
    case 'in_app_message_sent':
      return 'warning' as const
    case 'agent_replied':
    case 'ai_reply_generated':
      return 'success' as const
    default:
      return 'neutral' as const
  }
}

const breakpoints = useBreakpoints(breakpointsTailwind)
const isMobile = breakpoints.smaller('lg')
</script>

<template>
  <div class="contents">
    <UDashboardPanel
      id="inbox-1"
      :default-size="34"
      :min-size="26"
      :max-size="45"
      resizable
    >
      <template #header>
        <UDashboardNavbar title="Support Inbox & Monitoring">
          <template #trailing>
            <UBadge
              :label="overview.metrics.unreadCount"
              color="primary"
              variant="subtle"
            />
          </template>

          <template #right>
            <UButton
              icon="i-lucide-refresh-cw"
              size="xs"
              color="neutral"
              variant="ghost"
              :loading="pending"
              aria-label="Refresh support queue"
              @click="refresh()"
            />
          </template>
        </UDashboardNavbar>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 px-4 py-2.5 border-b border-default bg-elevated/30 text-xs">
          <div class="rounded-lg border border-default bg-default px-2.5 py-1.5">
            <p class="text-muted">
              Total Threads
            </p>
            <p class="font-bold text-sm text-highlighted">
              {{ overview.metrics.totalConversations }}
            </p>
          </div>
          <div class="rounded-lg border border-default bg-default px-2.5 py-1.5">
            <p class="text-muted">
              Needs Agent
            </p>
            <p class="font-bold text-sm text-warning-500">
              {{ overview.metrics.waitingAgentCount }}
            </p>
          </div>
          <div class="rounded-lg border border-default bg-default px-2.5 py-1.5">
            <p class="text-muted">
              Reply Health
            </p>
            <p class="font-bold text-sm text-success-500">
              {{ overview.metrics.aiSuccessRate }}%
            </p>
          </div>
          <div class="rounded-lg border border-default bg-default px-2.5 py-1.5">
            <p class="text-muted">
              Avg Latency
            </p>
            <p class="font-bold text-sm text-highlighted">
              {{ overview.metrics.avgAiLatencyMs }}ms
            </p>
          </div>
        </div>

        <div class="px-3 py-2 border-b border-default">
          <UTabs
            v-model="selectedTab"
            :items="tabItems"
            :content="false"
            size="xs"
            class="w-full"
          />
        </div>
      </template>

      <template #body>
        <div
          v-if="selectedTab === 'monitoring'"
          class="divide-y divide-default overflow-y-auto"
        >
          <div
            v-if="!overview.events.length"
            class="flex flex-col items-center justify-center py-16 px-4 text-center text-muted text-sm"
          >
            <UIcon
              name="i-lucide-activity"
              class="size-10 mb-2 opacity-60"
            />
            <p>No support monitoring events recorded yet.</p>
          </div>

          <div
            v-for="ev in overview.events"
            :key="ev.id"
            class="p-3.5 text-xs space-y-1 hover:bg-elevated/40 cursor-pointer"
            @click="() => { const m = mails.find(x => x.id === ev.conversation_id); if (m) handleSelectMail(m) }"
          >
            <div class="flex items-center justify-between gap-2">
              <UBadge
                :color="eventBadgeColor(ev.event_type)"
                variant="subtle"
                size="xs"
              >
                {{ ev.event_type.replaceAll('_', ' ') }}
              </UBadge>
              <span class="text-muted">
                {{ format(new Date(ev.created_at), 'dd MMM HH:mm:ss') }}
              </span>
            </div>
            <p class="font-medium text-highlighted truncate">
              {{ ev.conversation_title || ev.conversation_id }} • {{ ev.actor }}
            </p>
            <p class="text-dimmed line-clamp-2">
              {{ ev.detail }}
              <span
                v-if="ev.latency_ms !== null && ev.latency_ms !== undefined"
                class="font-mono text-primary ml-1"
              >
                ({{ ev.latency_ms }}ms)
              </span>
            </p>
          </div>
        </div>

        <template v-else>
          <InboxList
            v-if="filteredMails.length"
            :model-value="selectedMail"
            :mails="filteredMails"
            @update:model-value="handleSelectMail"
          />
          <div
            v-else
            class="flex flex-col items-center justify-center py-16 px-4 text-center text-muted text-sm"
          >
            <UIcon
              name="i-lucide-inbox"
              class="size-10 mb-2 opacity-60"
            />
            <p>No support messages match this filter.</p>
          </div>
        </template>
      </template>
    </UDashboardPanel>

    <InboxMail
      v-if="selectedMail"
      :mail="selectedMail"
      @close="selectedMail = null"
      @updated="refresh()"
    />
    <div
      v-else
      class="hidden lg:flex flex-1 flex-col items-center justify-center gap-3 text-center p-8"
    >
      <UIcon
        name="i-lucide-headset"
        class="size-20 text-dimmed opacity-60"
      />
      <h3 class="text-base font-semibold text-highlighted">
        Support Queue & Monitoring
      </h3>
      <p class="text-sm text-muted max-w-sm">
        Select any conversation on the left to inspect customer messages, respond in-app, or review automated support latency and health logs.
      </p>
    </div>

    <ClientOnly>
      <USlideover
        v-if="isMobile"
        v-model:open="isMailPanelOpen"
      >
        <template #content>
          <InboxMail
            v-if="selectedMail"
            :mail="selectedMail"
            @close="selectedMail = null"
            @updated="refresh()"
          />
        </template>
      </USlideover>
    </ClientOnly>
  </div>
</template>

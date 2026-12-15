<script setup lang="ts">
import { formatTimeAgo } from '@vueuse/core'
import { computed, onMounted, reactive, ref } from 'vue'

interface RecipientOption {
  id: number
  name: string
  email: string | null
  roles: string[]
}

interface BroadcastHistoryItem {
  id: string
  title: string
  message: string
  level: 'info' | 'success' | 'warning' | 'error'
  audience: 'all' | 'customers' | 'admins' | 'specific'
  recipient_ids?: number[]
  action_label?: string | null
  action_url?: string | null
  sent_count: number
  sender_name: string
  created_at?: string | null
}

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken } = useUserSession()

const state = reactive<{ [key: string]: boolean }>({
  email: true,
  desktop: true,
  sms: false,
  order_alerts: true,
  system_security: true,
  weekly_digest: false
})
const isSaving = ref(false)

const broadcastForm = reactive({
  audience: 'all' as 'all' | 'customers' | 'admins' | 'specific',
  recipient_ids: [] as number[],
  level: 'info' as 'info' | 'success' | 'warning' | 'error',
  title: '',
  message: '',
  action_label: '',
  action_url: ''
})

const audienceOptions = [
  { label: 'All Registered Users', value: 'all' },
  { label: 'Customers Only', value: 'customers' },
  { label: 'Administrators Only', value: 'admins' },
  { label: 'Specific User(s)', value: 'specific' }
]

const levelOptions = [
  { label: 'Info / Announcement', value: 'info' },
  { label: 'Success / Release', value: 'success' },
  { label: 'Important Notice (Warning)', value: 'warning' },
  { label: 'Urgent Alert', value: 'error' }
]

const quickTemplates = [
  {
    label: 'Maintenance Notice',
    level: 'warning' as const,
    title: 'Scheduled Platform Maintenance',
    message: 'We will perform brief infrastructure maintenance tonight. Downloads and checkout remain protected, and any queued support messages will be answered promptly.',
    action_label: 'Contact Support',
    action_url: '/chat'
  },
  {
    label: 'New Product Drop',
    level: 'success' as const,
    title: 'New Digital Release Available',
    message: 'Check out our newest engineering starter kits and developer resources now live in the T-J Tech storefront.',
    action_label: 'Browse Products',
    action_url: '/products'
  },
  {
    label: 'Security Reminder',
    level: 'info' as const,
    title: 'Enable Two-Factor Authentication',
    message: 'Keep your T-J Tech account and licensed downloads protected by turning on 2FA in your security settings.',
    action_label: 'Setup 2FA',
    action_url: '/dashboard/settings/security'
  }
]

const recipients = ref<RecipientOption[]>([])
const recipientSearch = ref('')
const broadcasts = ref<BroadcastHistoryItem[]>([])
const isSendingBroadcast = ref(false)
const isLoadingBroadcasts = ref(false)

const filteredRecipients = computed(() => {
  const q = recipientSearch.value.trim().toLowerCase()
  if (!q) return recipients.value
  return recipients.value.filter(u =>
    (u.name || '').toLowerCase().includes(q)
    || (u.email || '').toLowerCase().includes(q)
  )
})

function authHeaders(): Record<string, string> {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

async function loadBroadcastData() {
  isLoadingBroadcasts.value = true
  try {
    const [recList, histList] = await Promise.all([
      $fetch<RecipientOption[]>(`${config.public.apiBaseUrl}/v1/admin/notifications/recipients`, {
        headers: authHeaders(),
        credentials: 'include'
      }),
      $fetch<BroadcastHistoryItem[]>(`${config.public.apiBaseUrl}/v1/admin/notifications/broadcasts`, {
        headers: authHeaders(),
        credentials: 'include'
      })
    ])
    recipients.value = Array.isArray(recList) ? recList : []
    broadcasts.value = Array.isArray(histList) ? histList : []
  } catch {
    // Keep empty state on transient error
  } finally {
    isLoadingBroadcasts.value = false
  }
}

function applyTemplate(tpl: typeof quickTemplates[number]) {
  broadcastForm.level = tpl.level
  broadcastForm.title = tpl.title
  broadcastForm.message = tpl.message
  broadcastForm.action_label = tpl.action_label
  broadcastForm.action_url = tpl.action_url
}

function toggleRecipient(id: number) {
  const idx = broadcastForm.recipient_ids.indexOf(id)
  if (idx === -1) {
    broadcastForm.recipient_ids.push(id)
  } else {
    broadcastForm.recipient_ids.splice(idx, 1)
  }
}

async function sendBroadcast() {
  if (!broadcastForm.title.trim() || !broadcastForm.message.trim()) {
    toast.add({
      title: 'Title & Message Required',
      description: 'Type both a notification title and message before sending.',
      color: 'warning'
    })
    return
  }

  if (broadcastForm.audience === 'specific' && broadcastForm.recipient_ids.length === 0) {
    toast.add({
      title: 'Select Recipients',
      description: 'Choose at least one user when targeting specific recipients.',
      color: 'warning'
    })
    return
  }

  isSendingBroadcast.value = true
  try {
    const res = await $fetch<{ sentCount?: number, broadcast?: BroadcastHistoryItem }>(
      `${config.public.apiBaseUrl}/v1/admin/notifications/broadcast`,
      {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'include',
        body: {
          title: broadcastForm.title.trim(),
          message: broadcastForm.message.trim(),
          level: broadcastForm.level,
          audience: broadcastForm.audience,
          recipient_ids: broadcastForm.audience === 'specific' ? broadcastForm.recipient_ids : undefined,
          action_label: broadcastForm.action_label.trim() || undefined,
          action_url: broadcastForm.action_url.trim() || undefined
        }
      }
    )

    if (res?.broadcast) {
      broadcasts.value = [res.broadcast, ...broadcasts.value]
    } else {
      await loadBroadcastData()
    }

    toast.add({
      title: 'Notification Sent',
      description: `Delivered to ${res?.sentCount ?? 0} account(s).`,
      icon: 'i-lucide-send',
      color: 'success'
    })

    broadcastForm.title = ''
    broadcastForm.message = ''
    broadcastForm.action_label = ''
    broadcastForm.action_url = ''
    if (broadcastForm.audience === 'specific') {
      broadcastForm.recipient_ids = []
    }
  } catch (error: any) {
    toast.add({
      title: 'Broadcast Failed',
      description: error?.response?._data?.message || error?.data?.message || 'Could not dispatch notification.',
      color: 'error'
    })
  } finally {
    isSendingBroadcast.value = false
  }
}

onMounted(async () => {
  void loadBroadcastData()
  try {
    const res = await $fetch<{ preferences?: Record<string, boolean> }>(`${config.public.apiBaseUrl}/v1/admin/settings/notifications`, {
      headers: authHeaders(),
      credentials: 'include'
    })
    if (res?.preferences) {
      Object.assign(state, res.preferences)
    }
  } catch {
    // Keep defaults on error
  }
})

const sections = [{
  title: 'Notification Channels',
  description: 'Where should T-J Tech system alerts and customer inquiries be dispatched?',
  fields: [{
    name: 'email',
    label: 'Email Dispatch',
    description: 'Receive real-time notifications to your verified administrator email.'
  }, {
    name: 'desktop',
    label: 'Desktop Browser Push',
    description: 'Show in-app and browser popup notifications when active in the dashboard.'
  }, {
    name: 'sms',
    label: 'SMS / Urgent Alert',
    description: 'Send high-priority hardware alerts or payment issues via SMS.'
  }]
}, {
  title: 'Platform Events & Auditing',
  description: 'Configure automated notification triggers for store and system events.',
  fields: [{
    name: 'order_alerts',
    label: 'Orders & Payments',
    description: 'Immediate alert whenever a customer orders hardware or digital courses.'
  }, {
    name: 'system_security',
    label: 'Security & Access Audits',
    description: 'Alert when customer roles are promoted, demoted, or API credentials modified.'
  }, {
    name: 'weekly_digest',
    label: 'Executive Weekly Report',
    description: 'Receive a Monday morning digest summarizing sales, active users, and system uptime.'
  }]
}]

async function onChange(fieldName: string) {
  const isEnabled = Boolean(state[fieldName])
  isSaving.value = true
  try {
    const res = await $fetch<{ preferences?: Record<string, boolean> }>(`${config.public.apiBaseUrl}/v1/admin/settings/notifications`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: { [fieldName]: isEnabled }
    })
    if (res?.preferences) {
      Object.assign(state, res.preferences)
    }
    toast.add({
      title: 'Notification Preference Updated',
      description: `Preference for ${fieldName.replace(/_/g, ' ')} set to ${isEnabled ? 'ENABLED' : 'DISABLED'}.`,
      color: 'success',
      icon: 'i-lucide-check'
    })
  } catch (error: any) {
    state[fieldName] = !isEnabled
    toast.add({
      title: 'Update Failed',
      description: error?.response?._data?.message || error?.data?.message || 'Could not save notification preference.',
      color: 'error'
    })
  } finally {
    isSaving.value = false
  }
}

function levelColor(level: BroadcastHistoryItem['level']) {
  if (level === 'success') return 'success'
  if (level === 'warning') return 'warning'
  if (level === 'error') return 'error'
  return 'primary'
}
</script>

<template>
  <div class="space-y-8">
    <!-- Admin Broadcast / Specific Notification Composer -->
    <div class="space-y-4">
      <UPageCard
        title="Send Custom & Broadcast Notifications"
        description="Compose a custom message or start from a modifiable template and dispatch it to all users, customers, admins, or specific selected accounts."
        variant="naked"
      />

      <UPageCard variant="subtle">
        <form
          class="space-y-4"
          @submit.prevent="sendBroadcast"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-medium text-muted">Editable templates:</span>
            <UButton
              v-for="tpl in quickTemplates"
              :key="tpl.label"
              :label="tpl.label"
              size="xs"
              color="neutral"
              variant="outline"
              @click="applyTemplate(tpl)"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormField
              label="Target Audience"
              required
            >
              <USelect
                v-model="broadcastForm.audience"
                :items="audienceOptions"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Notification Type"
              required
            >
              <USelect
                v-model="broadcastForm.level"
                :items="levelOptions"
                class="w-full"
              />
            </UFormField>
          </div>

          <!-- Specific Recipient Multi-Picker -->
          <div
            v-if="broadcastForm.audience === 'specific'"
            class="space-y-2 rounded-lg border border-default p-3 bg-default/40"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-highlighted">
                Select Specific Recipient(s) ({{ broadcastForm.recipient_ids.length }} selected)
              </span>
              <UInput
                v-model="recipientSearch"
                size="xs"
                icon="i-lucide-search"
                placeholder="Search name or email..."
                class="w-48"
              />
            </div>

            <div class="max-h-44 overflow-y-auto divide-y divide-default">
              <label
                v-for="u in filteredRecipients"
                :key="u.id"
                class="flex items-center justify-between gap-2 py-2 px-1 cursor-pointer hover:bg-elevated/40 rounded text-sm"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    :checked="broadcastForm.recipient_ids.includes(u.id)"
                    class="rounded border-default"
                    @change="toggleRecipient(u.id)"
                  >
                  <span class="font-medium truncate">{{ u.name }}</span>
                  <span class="text-xs text-muted truncate">{{ u.email }}</span>
                </div>
                <UBadge
                  v-if="u.roles.includes('admin')"
                  color="primary"
                  variant="subtle"
                  size="xs"
                >
                  Admin
                </UBadge>
              </label>
              <p
                v-if="!filteredRecipients.length"
                class="text-xs text-muted py-3 text-center"
              >
                No matching user accounts found.
              </p>
            </div>
          </div>

          <UFormField
            label="Notification Title"
            required
          >
            <UInput
              v-model="broadcastForm.title"
              placeholder="e.g. Scheduled Maintenance or New Feature Update"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Message Content"
            required
          >
            <UTextarea
              v-model="broadcastForm.message"
              :rows="4"
              placeholder="Type your custom or modified notification message..."
              class="w-full"
            />
          </UFormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormField label="Optional Button Label">
              <UInput
                v-model="broadcastForm.action_label"
                placeholder="e.g. View Orders"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Optional Link URL / Path">
              <UInput
                v-model="broadcastForm.action_url"
                placeholder="e.g. /dashboard/orders or /products"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="flex justify-end pt-1">
            <UButton
              type="submit"
              color="primary"
              icon="i-lucide-send"
              :loading="isSendingBroadcast"
              label="Send Notification"
            />
          </div>
        </form>
      </UPageCard>

      <!-- Broadcast History -->
      <UPageCard
        title="Recent Dispatched Notifications"
        description="Audit log of custom notifications sent by administrators."
        variant="subtle"
      >
        <div
          v-if="isLoadingBroadcasts && !broadcasts.length"
          class="space-y-2 py-2"
        >
          <USkeleton class="h-12 w-full rounded" />
          <USkeleton class="h-12 w-full rounded" />
        </div>
        <p
          v-else-if="!broadcasts.length"
          class="text-sm text-muted py-2"
        >
          No custom notifications have been broadcast yet.
        </p>
        <div
          v-else
          class="divide-y divide-default"
        >
          <div
            v-for="item in broadcasts"
            :key="item.id"
            class="py-3 first:pt-0 last:pb-0 space-y-1"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="font-medium text-sm text-highlighted truncate">{{ item.title }}</span>
                <UBadge
                  :color="levelColor(item.level)"
                  variant="subtle"
                  size="xs"
                  class="capitalize"
                >
                  {{ item.level }}
                </UBadge>
                <UBadge
                  color="neutral"
                  variant="outline"
                  size="xs"
                  class="capitalize"
                >
                  {{ item.audience }} ({{ item.sent_count }})
                </UBadge>
              </div>
              <time
                v-if="item.created_at"
                :datetime="item.created_at"
                class="text-xs text-muted shrink-0"
                v-text="formatTimeAgo(new Date(item.created_at))"
              />
            </div>
            <p class="text-xs text-muted line-clamp-2">
              {{ item.message }}
            </p>
          </div>
        </div>
      </UPageCard>
    </div>

    <!-- Platform Channel & Audit Toggles -->
    <div
      v-for="(section, index) in sections"
      :key="index"
    >
      <UPageCard
        :title="section.title"
        :description="section.description"
        variant="naked"
        class="mb-4"
      />

      <UPageCard
        variant="subtle"
        :ui="{ container: 'divide-y divide-default' }"
      >
        <UFormField
          v-for="field in section.fields"
          :key="field.name"
          :name="field.name"
          :label="field.label"
          :description="field.description"
          class="flex items-center justify-between not-last:pb-4 gap-2"
        >
          <USwitch
            v-model="state[field.name]"
            @update:model-value="() => onChange(field.name)"
          />
        </UFormField>
      </UPageCard>
    </div>
  </div>
</template>

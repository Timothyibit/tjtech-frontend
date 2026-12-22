<script setup lang="ts">
definePageMeta({
  layout: 'admin'
})

interface SubscriberRecord {
  id: number
  email: string
  topic: 'newsletter' | 'learning' | 'hardware'
  status: 'subscribed' | 'unsubscribed'
  source: string | null
  subscribed_at: string | null
  created_at: string
}

const config = useRuntimeConfig()
const { getStoredToken } = useUserSession()
const toast = useToast()

const topicOptions = [
  { label: 'All Topics', value: '' },
  { label: 'Newsletter', value: 'newsletter' },
  { label: 'Learning Updates', value: 'learning' },
  { label: 'Hardware Updates', value: 'hardware' }
]

const statusOptions = [
  { label: 'All Statuses', value: '' },
  { label: 'Subscribed', value: 'subscribed' },
  { label: 'Unsubscribed', value: 'unsubscribed' }
]

const loading = ref(true)
const errorMsg = ref('')
const search = ref('')
const topicFilter = ref('')
const statusFilter = ref('')
const items = ref<SubscriberRecord[]>([])
const meta = ref({ total: 0, subscribed: 0, newsletter: 0, learning: 0 })
const deletingId = ref<number | null>(null)

function authHeaders() {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

function formatDate(iso: string | null) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return iso
  }
}

async function fetchSubscribers() {
  loading.value = true
  errorMsg.value = ''
  try {
    const query = new URLSearchParams()
    if (topicFilter.value) query.set('topic', topicFilter.value)
    if (statusFilter.value) query.set('status', statusFilter.value)
    if (search.value.trim()) query.set('search', search.value.trim())
    const res = await $fetch<{
      data: SubscriberRecord[]
      meta?: { total?: number, subscribed?: number, newsletter?: number, learning?: number }
    }>(`${config.public.apiBaseUrl}/v1/admin/subscribers?${query.toString()}`, {
      headers: authHeaders()
    })
    items.value = res.data || []
    meta.value = {
      total: res.meta?.total ?? items.value.length,
      subscribed: res.meta?.subscribed ?? 0,
      newsletter: res.meta?.newsletter ?? 0,
      learning: res.meta?.learning ?? 0
    }
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    errorMsg.value = fetchErr?.data?.message || 'Could not load subscribers. Ensure the latest backend migration has been run.'
  } finally {
    loading.value = false
  }
}

async function removeSubscriber(id: number) {
  deletingId.value = id
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/subscribers/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    items.value = items.value.filter(i => i.id !== id)
    toast.add({ title: 'Subscriber removed', color: 'info' })
    await fetchSubscribers()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    toast.add({
      title: 'Could not remove subscriber',
      description: fetchErr?.data?.message || 'Please try again.',
      color: 'error'
    })
  } finally {
    deletingId.value = null
  }
}

watch([topicFilter, statusFilter], () => fetchSubscribers())
onMounted(() => fetchSubscribers())
</script>

<template>
  <UDashboardPanel id="admin-subscribers">
    <template #header>
      <UDashboardNavbar title="Subscribers & Opt-ins">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <UButton
            label="Refresh"
            icon="i-lucide-refresh-cw"
            color="neutral"
            variant="outline"
            size="sm"
            :loading="loading"
            @click="fetchSubscribers"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="p-4 sm:p-6 space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="rounded-xl border border-default bg-default p-4">
            <p class="text-xs text-muted">
              Active Subscribers
            </p>
            <p class="text-2xl font-bold text-highlighted tabular-nums mt-1">
              {{ meta.subscribed }}
            </p>
          </div>
          <div class="rounded-xl border border-default bg-default p-4">
            <p class="text-xs text-muted">
              Newsletter
            </p>
            <p class="text-2xl font-bold text-highlighted tabular-nums mt-1">
              {{ meta.newsletter }}
            </p>
          </div>
          <div class="rounded-xl border border-default bg-default p-4">
            <p class="text-xs text-muted">
              Learning Updates
            </p>
            <p class="text-2xl font-bold text-highlighted tabular-nums mt-1">
              {{ meta.learning }}
            </p>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <form
            class="flex gap-2 flex-1 max-w-md"
            @submit.prevent="fetchSubscribers"
          >
            <UInput
              v-model="search"
              placeholder="Search email address..."
              icon="i-lucide-search"
              class="flex-1"
            />
            <UButton
              type="submit"
              label="Search"
              color="neutral"
              variant="outline"
            />
          </form>

          <div class="flex gap-2">
            <USelect
              v-model="topicFilter"
              :items="topicOptions"
              value-key="value"
              label-key="label"
              class="w-44"
            />
            <USelect
              v-model="statusFilter"
              :items="statusOptions"
              value-key="value"
              label-key="label"
              class="w-40"
            />
          </div>
        </div>

        <p
          v-if="errorMsg"
          class="text-sm text-error"
        >
          {{ errorMsg }}
        </p>

        <div
          v-if="loading"
          class="space-y-3"
        >
          <USkeleton class="h-12 w-full rounded-xl" />
          <USkeleton class="h-12 w-full rounded-xl" />
        </div>

        <div
          v-else-if="!items.length"
          class="rounded-2xl border border-default bg-default p-12 text-center"
        >
          <p class="text-sm font-medium text-highlighted">
            No subscribers found.
          </p>
          <p class="text-xs text-muted mt-1">
            Opt-ins from the footer newsletter and /learn page appear here automatically.
          </p>
        </div>

        <div
          v-else
          class="rounded-2xl border border-default bg-default overflow-x-auto"
        >
          <table class="w-full text-sm text-left">
            <thead class="border-b border-default bg-elevated/30 text-xs text-muted">
              <tr>
                <th class="px-4 py-3 font-medium">
                  Email
                </th>
                <th class="px-4 py-3 font-medium">
                  Topic
                </th>
                <th class="px-4 py-3 font-medium">
                  Status
                </th>
                <th class="px-4 py-3 font-medium">
                  Source
                </th>
                <th class="px-4 py-3 font-medium">
                  Joined
                </th>
                <th class="px-4 py-3 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default/60">
              <tr
                v-for="row in items"
                :key="row.id"
                class="hover:bg-elevated/25 transition-colors"
              >
                <td class="px-4 py-3 font-medium text-highlighted">
                  {{ row.email }}
                </td>
                <td class="px-4 py-3 text-muted capitalize whitespace-nowrap">
                  {{ row.topic }}
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <UBadge
                    :label="row.status"
                    :color="row.status === 'subscribed' ? 'success' : 'neutral'"
                    variant="subtle"
                    size="xs"
                    class="capitalize"
                  />
                </td>
                <td class="px-4 py-3 text-xs text-muted whitespace-nowrap">
                  {{ row.source || '—' }}
                </td>
                <td class="px-4 py-3 text-xs text-muted whitespace-nowrap tabular-nums">
                  {{ formatDate(row.subscribed_at || row.created_at) }}
                </td>
                <td class="px-4 py-3 text-right whitespace-nowrap">
                  <UButton
                    label="Remove"
                    size="xs"
                    color="error"
                    variant="ghost"
                    :loading="deletingId === row.id"
                    @click="removeSubscriber(row.id)"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>

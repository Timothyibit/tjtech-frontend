<script setup lang="ts">
definePageMeta({
  layout: 'admin'
})

interface EnquiryRecord {
  id: number
  reference: string
  name: string
  email: string
  organization: string | null
  topic: string
  budget: string | null
  timeline: string | null
  details: string
  status: 'new' | 'reviewing' | 'proposal_sent' | 'agreed' | 'closed'
  staff_notes: string | null
  source: string | null
  created_at: string
  assignee?: { id: number, name: string, email: string } | null
}

const config = useRuntimeConfig()
const { getStoredToken } = useUserSession()
const toast = useToast()

const statusOptions = [
  { label: 'All Statuses', value: '' },
  { label: 'New', value: 'new' },
  { label: 'Reviewing', value: 'reviewing' },
  { label: 'Proposal Sent', value: 'proposal_sent' },
  { label: 'Agreed', value: 'agreed' },
  { label: 'Closed', value: 'closed' }
]

const editStatuses = [
  { label: 'New', value: 'new' },
  { label: 'Reviewing', value: 'reviewing' },
  { label: 'Proposal Sent', value: 'proposal_sent' },
  { label: 'Agreed', value: 'agreed' },
  { label: 'Closed', value: 'closed' }
]

const loading = ref(true)
const errorMsg = ref('')
const search = ref('')
const statusFilter = ref('')
const items = ref<EnquiryRecord[]>([])
const counts = ref<Record<string, number>>({})
const total = ref(0)

const selected = ref<EnquiryRecord | null>(null)
const modalOpen = ref(false)
const editStatus = ref<EnquiryRecord['status']>('new')
const editNotes = ref('')
const saving = ref(false)
const deletingId = ref<number | null>(null)

function authHeaders() {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

function statusBadgeColor(status: string) {
  switch (status) {
    case 'new': return 'primary'
    case 'reviewing': return 'info'
    case 'proposal_sent': return 'warning'
    case 'agreed': return 'success'
    default: return 'neutral'
  }
}

function formatDate(iso: string) {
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

async function fetchEnquiries() {
  loading.value = true
  errorMsg.value = ''
  try {
    const query = new URLSearchParams()
    if (statusFilter.value) query.set('status', statusFilter.value)
    if (search.value.trim()) query.set('search', search.value.trim())
    const res = await $fetch<{ data: EnquiryRecord[], meta?: { total?: number, counts?: Record<string, number> } }>(
      `${config.public.apiBaseUrl}/v1/admin/enquiries?${query.toString()}`,
      { headers: authHeaders() }
    )
    items.value = res.data || []
    total.value = res.meta?.total ?? items.value.length
    counts.value = res.meta?.counts || {}
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    errorMsg.value = fetchErr?.data?.message || 'Could not load project enquiries. Ensure the latest backend migration has been run.'
  } finally {
    loading.value = false
  }
}

function openEnquiry(row: EnquiryRecord) {
  selected.value = row
  editStatus.value = row.status
  editNotes.value = row.staff_notes || ''
  modalOpen.value = true
}

async function saveEnquiry() {
  if (!selected.value) return
  saving.value = true
  try {
    const res = await $fetch<{ data: EnquiryRecord }>(
      `${config.public.apiBaseUrl}/v1/admin/enquiries/${selected.value.id}`,
      {
        method: 'PUT',
        headers: authHeaders(),
        body: {
          status: editStatus.value,
          staff_notes: editNotes.value
        }
      }
    )
    const idx = items.value.findIndex(i => i.id === selected.value!.id)
    if (idx !== -1 && res.data) {
      items.value[idx] = res.data
    }
    toast.add({ title: 'Enquiry updated', color: 'success' })
    modalOpen.value = false
    await fetchEnquiries()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    toast.add({
      title: 'Update failed',
      description: fetchErr?.data?.message || 'Could not save enquiry changes.',
      color: 'error'
    })
  } finally {
    saving.value = false
  }
}

async function deleteEnquiry(id: number) {
  deletingId.value = id
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/enquiries/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    items.value = items.value.filter(i => i.id !== id)
    if (selected.value?.id === id) modalOpen.value = false
    toast.add({ title: 'Enquiry deleted', color: 'info' })
    await fetchEnquiries()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    toast.add({
      title: 'Delete failed',
      description: fetchErr?.data?.message || 'Could not delete enquiry.',
      color: 'error'
    })
  } finally {
    deletingId.value = null
  }
}

watch(statusFilter, () => fetchEnquiries())
onMounted(() => fetchEnquiries())
</script>

<template>
  <div>
    <UDashboardPanel id="admin-enquiries">
      <template #header>
        <UDashboardNavbar title="Project Enquiries">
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
              @click="fetchEnquiries"
            />
          </template>
        </UDashboardNavbar>
      </template>

      <template #body>
        <div class="p-4 sm:p-6 space-y-6">
          <!-- Summary Strip -->
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div
              v-for="st in editStatuses"
              :key="st.value"
              class="rounded-xl border border-default bg-default p-4 cursor-pointer transition-colors hover:border-primary/50"
              :class="statusFilter === st.value ? 'border-primary ring-1 ring-primary/20' : ''"
              @click="statusFilter = statusFilter === st.value ? '' : st.value"
            >
              <p class="text-xs text-muted">
                {{ st.label }}
              </p>
              <p class="text-2xl font-bold text-highlighted tabular-nums mt-1">
                {{ counts[st.value] ?? 0 }}
              </p>
            </div>
          </div>

          <!-- Filters -->
          <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <form
              class="flex gap-2 flex-1 max-w-md"
              @submit.prevent="fetchEnquiries"
            >
              <UInput
                v-model="search"
                placeholder="Search name, email, reference..."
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

            <USelect
              v-model="statusFilter"
              :items="statusOptions"
              value-key="value"
              label-key="label"
              class="w-full sm:w-48"
            />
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
            <USkeleton class="h-14 w-full rounded-xl" />
            <USkeleton class="h-14 w-full rounded-xl" />
            <USkeleton class="h-14 w-full rounded-xl" />
          </div>

          <div
            v-else-if="!items.length"
            class="rounded-2xl border border-default bg-default p-12 text-center"
          >
            <p class="text-sm font-medium text-highlighted">
              No enquiries found.
            </p>
            <p class="text-xs text-muted mt-1">
              Submissions from /solutions and /contact appear here automatically.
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
                    Reference
                  </th>
                  <th class="px-4 py-3 font-medium">
                    Contact
                  </th>
                  <th class="px-4 py-3 font-medium">
                    Topic
                  </th>
                  <th class="px-4 py-3 font-medium">
                    Status
                  </th>
                  <th class="px-4 py-3 font-medium">
                    Date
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
                  <td class="px-4 py-3 font-mono text-xs text-highlighted whitespace-nowrap tabular-nums">
                    {{ row.reference }}
                  </td>
                  <td class="px-4 py-3 min-w-[200px]">
                    <p class="font-medium text-highlighted">
                      {{ row.name }}
                    </p>
                    <p class="text-xs text-muted">
                      {{ row.email }}<template v-if="row.organization">
                        · {{ row.organization }}
                      </template>
                    </p>
                  </td>
                  <td class="px-4 py-3 text-muted whitespace-nowrap">
                    {{ row.topic }}
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <UBadge
                      :label="row.status.replace('_', ' ')"
                      :color="statusBadgeColor(row.status)"
                      variant="subtle"
                      size="xs"
                      class="capitalize"
                    />
                  </td>
                  <td class="px-4 py-3 text-xs text-muted whitespace-nowrap tabular-nums">
                    {{ formatDate(row.created_at) }}
                  </td>
                  <td class="px-4 py-3 text-right whitespace-nowrap">
                    <UButton
                      label="Review"
                      size="xs"
                      color="neutral"
                      variant="outline"
                      @click="openEnquiry(row)"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </UDashboardPanel>

    <UModal
      v-model:open="modalOpen"
      :title="selected ? `Enquiry ${selected.reference}` : 'Enquiry Details'"
    >
      <template #body>
        <div
          v-if="selected"
          class="space-y-4 text-sm"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-default">
            <div>
              <p class="text-xs text-muted">
                Name
              </p>
              <p class="font-medium text-highlighted">
                {{ selected.name }}
              </p>
            </div>
            <div>
              <p class="text-xs text-muted">
                Email
              </p>
              <a
                :href="`mailto:${selected.email}`"
                class="font-medium text-primary hover:underline break-all"
              >{{ selected.email }}</a>
            </div>
            <div v-if="selected.organization">
              <p class="text-xs text-muted">
                Organization
              </p>
              <p class="text-highlighted">
                {{ selected.organization }}
              </p>
            </div>
            <div>
              <p class="text-xs text-muted">
                Topic
              </p>
              <p class="text-highlighted">
                {{ selected.topic }}
              </p>
            </div>
            <div v-if="selected.budget">
              <p class="text-xs text-muted">
                Estimated Budget
              </p>
              <p class="text-highlighted">
                {{ selected.budget }}
              </p>
            </div>
            <div v-if="selected.timeline">
              <p class="text-xs text-muted">
                Timeline
              </p>
              <p class="text-highlighted">
                {{ selected.timeline }}
              </p>
            </div>
          </div>

          <div>
            <p class="text-xs text-muted mb-1">
              Details
            </p>
            <p class="text-highlighted leading-relaxed whitespace-pre-line rounded-lg bg-elevated/40 p-3 border border-default/60">
              {{ selected.details }}
            </p>
          </div>

          <UFormField label="Status">
            <USelect
              v-model="editStatus"
              :items="editStatuses"
              value-key="value"
              label-key="label"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Internal Staff Notes">
            <UTextarea
              v-model="editNotes"
              :rows="3"
              placeholder="Record follow-up notes or proposal details..."
              class="w-full"
            />
          </UFormField>
        </div>
      </template>

      <template #footer>
        <div class="flex items-center justify-between w-full gap-2">
          <UButton
            v-if="selected"
            label="Delete"
            color="error"
            variant="ghost"
            size="sm"
            :loading="deletingId === selected.id"
            @click="deleteEnquiry(selected.id)"
          />
          <div class="flex items-center gap-2 ml-auto">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="modalOpen = false"
            />
            <UButton
              label="Save Changes"
              color="primary"
              :loading="saving"
              @click="saveEnquiry"
            />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'My Bookings | T-J Technologies' })

interface Booking {
  id: number
  seats: number
  status: string
  session?: {
    code: string
    programme?: { title: string }
    venue?: { name: string, city?: string, is_virtual?: boolean }
  }
}

const config = useRuntimeConfig()
const { getStoredToken } = useUserSession()
const { isEnabled, fetchFlags } = useFeatureFlags()
const toast = useToast()
const cancellingId = ref<number | null>(null)
const trainingEnabled = computed(() => isEnabled('t2_training'))

const { data: bookings, pending, refresh } = useApiFetch<Booking[]>('/v1/me/bookings', {
  server: false,
  lazy: true,
  immediate: false
})

onMounted(async () => {
  await fetchFlags()
  if (trainingEnabled.value) {
    await refresh()
  }
})

async function cancelBooking(id: number) {
  cancellingId.value = id
  try {
    const token = getStoredToken()
    await $fetch(`${config.public.apiBaseUrl}/v1/me/bookings/${id}/cancel`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    })
    toast.add({ title: 'Booking cancelled', color: 'success' })
    await refresh()
  } catch (err: any) {
    toast.add({
      title: 'Could not cancel booking',
      description: err?.data?.message || 'Please try again.',
      color: 'error'
    })
  } finally {
    cancellingId.value = null
  }
}
</script>

<template>
  <div class="p-6 space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">
        My Bookings
      </h1>
      <p class="text-sm text-muted mt-1">
        Manage physical training seats, cohort schedules and attendance records.
      </p>
    </div>

    <div v-if="!trainingEnabled" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        Training bookings are not yet open.
      </p>
      <UButton class="mt-4" color="primary" to="/learn">
        Explore Learn
      </UButton>
    </div>
    <div v-else-if="pending" class="py-12 text-center text-muted">
      Loading bookings...
    </div>
    <div v-else-if="!bookings || bookings.length === 0" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        No training bookings yet.
      </p>
    </div>
    <div v-else class="grid gap-4 md:grid-cols-2">
      <UCard v-for="booking in bookings" :key="booking.id">
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0 space-y-1">
            <h2 class="font-semibold text-highlighted truncate">
              {{ booking.session?.programme?.title || 'Training Session' }}
            </h2>
            <p class="text-xs text-muted">
              Code: {{ booking.session?.code }} · {{ booking.seats }} seat(s) · {{ booking.status }}
            </p>
          </div>
          <UButton
            v-if="booking.status === 'held' || booking.status === 'confirmed'"
            size="sm"
            color="error"
            variant="soft"
            :loading="cancellingId === booking.id"
            @click="cancelBooking(booking.id)"
          >
            Cancel
          </UButton>
        </div>
      </UCard>
    </div>
  </div>
</template>

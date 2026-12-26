<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'My Learning | T-J Technologies' })

const { isEnabled, fetchFlags } = useFeatureFlags()
const enabled = computed(() => isEnabled('learn_catalog'))
const { data: enrollments, pending, refresh } = useApiFetch<any[]>('/v1/me/learning', {
  server: false,
  lazy: true,
  immediate: false
})

onMounted(async () => {
  await fetchFlags()
  if (enabled.value) {
    await refresh()
  }
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">
        My Learning
      </h1>
      <p class="text-sm text-muted mt-1">
        Continue enrolled courses and track your lesson progress.
      </p>
    </div>

    <div v-if="!enabled" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        Courses are coming soon. Join the waitlist on Learn.
      </p>
      <UButton class="mt-4" color="primary" to="/learn">
        Go to Learn
      </UButton>
    </div>
    <div v-else-if="pending" class="py-12 text-center text-muted">
      Loading courses...
    </div>
    <div v-else-if="!enrollments || enrollments.length === 0" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        You are not enrolled in any courses yet.
      </p>
    </div>
    <div v-else class="grid gap-4 md:grid-cols-2">
      <UCard v-for="enr in enrollments" :key="enr.id">
        <h2 class="font-semibold text-highlighted">
          {{ enr.course?.title }}
        </h2>
        <p class="text-xs text-muted mt-1 capitalize">
          Status: {{ enr.status }}
        </p>
      </UCard>
    </div>
  </div>
</template>

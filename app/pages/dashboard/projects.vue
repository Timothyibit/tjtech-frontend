<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'My Projects | T-J Technologies' })

const { isEnabled, fetchFlags } = useFeatureFlags()
const enabled = computed(() => isEnabled('my_projects'))
const { data: projects, pending, refresh } = useApiFetch<any[]>('/v1/me/projects', {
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
        My Projects
      </h1>
      <p class="text-sm text-muted mt-1">
        Track milestones, deliverables and approvals for active client engagements.
      </p>
    </div>

    <div v-if="!enabled" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        Client project portal is not yet enabled.
      </p>
      <UButton class="mt-4" color="primary" to="/solutions">
        Explore Solutions
      </UButton>
    </div>
    <div v-else-if="pending" class="py-12 text-center text-muted">
      Loading projects...
    </div>
    <div v-else-if="!projects || projects.length === 0" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        No active projects yet.
      </p>
    </div>
    <div v-else class="grid gap-4 md:grid-cols-2">
      <UCard v-for="project in projects" :key="project.id">
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <h2 class="font-semibold text-highlighted truncate">
              {{ project.title }}
            </h2>
            <p class="text-xs text-muted mt-1 capitalize">
              Stage: {{ project.stage }}
            </p>
          </div>
          <UButton size="sm" color="neutral" variant="outline" to="/chat">
            Support
          </UButton>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({
  title: 'Search | T-J Technologies',
  description: 'Search published products, courses and insights.'
})

interface SearchResult {
  type: string
  label: string
  title: string
  url: string
}

const config = useRuntimeConfig()
const route = useRoute()
const query = ref(String(route.query.q || ''))
const results = ref<SearchResult[]>([])
const loading = ref(false)
const searched = ref(false)

async function runSearch() {
  const q = query.value.trim()
  if (q.length < 2) {
    results.value = []
    searched.value = false
    return
  }
  loading.value = true
  try {
    const res = await $fetch<{ results: SearchResult[] }>(`${config.public.apiBaseUrl}/v1/search`, {
      query: { q }
    })
    results.value = res.results || []
    searched.value = true
  } catch {
    results.value = []
    searched.value = true
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (query.value.trim().length >= 2) {
    runSearch()
  }
})
</script>

<template>
  <UContainer class="py-12 max-w-3xl space-y-6">
    <div>
      <h1 class="text-3xl font-bold text-highlighted">
        Search
      </h1>
      <p class="text-sm text-muted mt-1">
        Discover published products, courses and articles across T-J Technologies.
      </p>
    </div>

    <form class="flex gap-2" @submit.prevent="runSearch">
      <UInput
        v-model="query"
        placeholder="Search products, courses, or insights..."
        icon="i-lucide-search"
        size="lg"
        class="flex-1"
      />
      <UButton type="submit" color="primary" size="lg" :loading="loading">
        Search
      </UButton>
    </form>

    <div v-if="searched && results.length === 0" class="py-10 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        No published results matched "{{ query }}".
      </p>
    </div>

    <div v-else-if="results.length > 0" class="space-y-3">
      <NuxtLink
        v-for="item in results"
        :key="`${item.type}-${item.url}`"
        :to="item.url"
        class="block p-4 border border-default rounded-xl hover:border-primary transition-colors"
      >
        <p class="text-xs font-medium text-primary uppercase tracking-wide">
          {{ item.label }}
        </p>
        <h2 class="text-base font-semibold text-highlighted mt-0.5">
          {{ item.title }}
        </h2>
      </NuxtLink>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PortfolioSpeakingEvent } from '~/types/portfolio'

definePageMeta({
  layout: 'portfolio'
})

const { portfolio, fetchPublicPortfolio } = usePortfolioData()

await useAsyncData('portfolio-public-data', () => fetchPublicPortfolio())

const page = computed(() => portfolio.value.speakingPage)
const seo = computed(() => portfolio.value.seo.speaking)

useSeoMeta({
  title: () => seo.value?.title || page.value.title,
  ogTitle: () => seo.value?.title || page.value.title,
  description: () => seo.value?.description || page.value.description,
  ogDescription: () => seo.value?.description || page.value.description
})

const groupedEvents = computed((): Record<PortfolioSpeakingEvent['category'], PortfolioSpeakingEvent[]> => {
  const events = page.value.events || []
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(a.date || 0).getTime()
    const dateB = new Date(b.date || 0).getTime()
    return dateB - dateA
  })

  const grouped: Record<PortfolioSpeakingEvent['category'], PortfolioSpeakingEvent[]> = {
    'Conference': [],
    'Live talk': [],
    'Podcast': []
  }

  for (const event of sortedEvents) {
    if (grouped[event.category]) {
      grouped[event.category].push(event)
    }
  }
  return grouped
})

function formatDate(dateString?: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long'
  })
}
</script>

<template>
  <UPage v-if="page">
    <UPageHero
      :title="page.title"
      :description="page.description"
      :ui="{
        title: 'mx-0! text-left',
        description: 'mx-0! text-left',
        links: 'justify-start'
      }"
    >
      <template #links>
        <div
          v-if="page.links?.length"
          class="flex flex-wrap items-center gap-2"
        >
          <UButton
            v-for="(link, idx) in page.links"
            :key="`${link.label}-${idx}`"
            :label="link.label"
            :to="link.to"
            :target="link.target || undefined"
            :color="link.color || 'primary'"
            :variant="link.variant || 'solid'"
            :icon="link.icon || undefined"
          />
        </div>
      </template>
    </UPageHero>

    <UPageSection
      :ui="{
        container: 'pt-0!'
      }"
    >
      <div
        v-for="(eventsInCategory, category) in groupedEvents"
        :key="category"
        class="grid grid-cols-1 lg:grid-cols-3 lg:gap-8 mb-16 last:mb-0"
      >
        <div class="lg:col-span-1 mb-4 lg:mb-0">
          <h2 class="lg:sticky lg:top-16 text-xl font-semibold tracking-tight text-highlighted">
            {{ category.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()) }}s
          </h2>
        </div>

        <div class="lg:col-span-2 space-y-8">
          <div
            v-for="(event, index) in eventsInCategory"
            :key="`${category}-${index}`"
            class="group relative pl-6 border-l border-default"
          >
            <NuxtLink
              v-if="event.url"
              :to="event.url"
              target="_blank"
              rel="noopener noreferrer"
              class="absolute inset-0"
            />
            <div class="mb-1 text-sm font-medium text-muted">
              <span>{{ event.location }}</span>
              <span
                v-if="event.location && event.date"
                class="mx-1"
              >·</span>
              <span v-if="event.date">{{ formatDate(event.date) }}</span>
            </div>

            <h3 class="text-lg font-semibold text-highlighted">
              {{ event.title }}
            </h3>

            <span
              v-if="event.url"
              class="inline-flex items-center gap-1 text-sm text-primary pt-2"
            >
              <span>{{ event.category === 'Podcast' ? 'Listen' : 'View Details' }}</span>
              <UIcon
                name="i-lucide-arrow-right"
                class="size-4 transition-all opacity-0 group-hover:translate-x-1 group-hover:opacity-100"
              />
            </span>
          </div>
        </div>
      </div>
    </UPageSection>
  </UPage>
</template>

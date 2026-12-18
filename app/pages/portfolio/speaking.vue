<script setup lang="ts">
import { computed } from 'vue'

definePageMeta({
  layout: 'portfolio'
})

type Event = {
  title: string
  date: string
  location: string
  url?: string
  category: 'Conference' | 'Live talk' | 'Podcast'
}

const { data: rawPage } = await useAsyncData('portfolio-speaking', () => {
  return queryCollection('portfolio_speaking').first()
})

if (!rawPage.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

const page = computed(() => ({
  ...rawPage.value,
  ...(rawPage.value?.meta || {})
}))

const title = computed(() => page.value?.seo?.title || page.value?.title)
const description = computed(() => page.value?.seo?.description || page.value?.description)

useSeoMeta({
  title: title.value,
  ogTitle: title.value,
  description: description.value,
  ogDescription: description.value
})

const { global } = useAppConfig()

const groupedEvents = computed((): Record<Event['category'], Event[]> => {
  const events = page.value?.events || []
  const sortedEvents = [...events].sort((a, b) => {
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
  })

  const grouped: Record<Event['category'], Event[]> = {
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
  <div
    v-if="page"
    class="space-y-12 pb-8 pt-6"
  >
    <header class="space-y-4 max-w-3xl border-b border-default pb-10">
      <p class="text-xs font-semibold uppercase tracking-wider text-primary">
        Speaking & Community Training
      </p>
      <h1 class="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-highlighted text-balance">
        {{ page.title }}
      </h1>
      <p class="text-base text-muted leading-relaxed">
        {{ page.description }}
      </p>
      <div class="pt-2">
        <UButton
          v-if="page.links"
          :to="`mailto:${global.email}`"
          v-bind="page.links[0]"
        />
      </div>
    </header>

    <div class="space-y-14">
      <section
        v-for="(eventsInCategory, category) in groupedEvents"
        :key="category"
        class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8"
      >
        <div class="lg:col-span-4">
          <h2 class="lg:sticky lg:top-24 text-xl font-bold tracking-tight text-highlighted">
            {{ category }}s
          </h2>
        </div>

        <div class="lg:col-span-8 divide-y divide-default border-y border-default">
          <div
            v-for="(event, index) in eventsInCategory"
            :key="`${category}-${index}`"
            class="group py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div class="space-y-1">
              <p class="text-xs text-muted">
                <span>{{ event.location }}</span>
                <span
                  v-if="event.location && event.date"
                  aria-hidden="true"
                > · </span>
                <span
                  v-if="event.date"
                  class="tabular-nums"
                >{{ formatDate(event.date) }}</span>
              </p>
              <h3 class="text-base sm:text-lg font-semibold text-highlighted">
                {{ event.title }}
              </h3>
            </div>

            <NuxtLink
              v-if="event.url"
              :to="event.url"
              target="_blank"
              rel="noopener noreferrer"
              class="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>{{ event.category === 'Podcast' ? 'Read / Listen' : 'Session Info' }}</span>
              <UIcon
                name="i-lucide-arrow-up-right"
                class="size-3.5"
              />
            </NuxtLink>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

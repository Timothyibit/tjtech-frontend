<script setup lang="ts">
import { computed, ref } from 'vue'
import type { LightboxProject } from '~/components/portfolio/ProjectLightbox.vue'

definePageMeta({
  layout: 'portfolio'
})

const { data: rawPage } = await useAsyncData('projects-page', () => {
  return queryCollection('portfolio_pages').path('/portfolio/projects').first()
})

if (!rawPage.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

const { data: rawProjects } = await useAsyncData('portfolio-projects', () => {
  return queryCollection('portfolio_projects').all()
})

const page = computed(() => ({
  ...rawPage.value,
  ...(rawPage.value?.meta || {})
}))

interface PortfolioProject {
  title: string
  category?: string
  role?: string
  description?: string
  impact?: string
  contributors?: string
  image?: string
  screenshots?: string[]
  url?: string
  secondaryUrl?: string
  secondaryLabel?: string
  tags?: string[]
  date?: string
  meta?: Partial<PortfolioProject>
}

const projects = computed<PortfolioProject[]>(() => {
  const mappedProjects = ((rawProjects.value || []) as PortfolioProject[]).map(project => ({
    ...project,
    ...(project.meta || {})
  }))

  return mappedProjects.sort((a, b) => {
    const dateA = new Date(a.date || 0).getTime()
    const dateB = new Date(b.date || 0).getTime()
    return dateB - dateA
  })
})

const activeCategory = ref('All')
const categories = computed(() => {
  const unique = new Set<string>(['All'])
  for (const p of projects.value) {
    if (p.category) unique.add(p.category)
  }
  return Array.from(unique)
})

const filteredProjects = computed(() => {
  if (activeCategory.value === 'All') return projects.value
  return projects.value.filter(p => p.category === activeCategory.value)
})

const lightboxOpen = ref(false)
const activeLightboxProject = ref<LightboxProject | null>(null)
const activeInitialIndex = ref(0)

function openGallery(project: PortfolioProject, idx = 0) {
  const screenshots = Array.isArray(project.screenshots) && project.screenshots.length
    ? project.screenshots
    : project.image
      ? [project.image]
      : []

  if (!screenshots.length) return

  activeLightboxProject.value = {
    title: project.title,
    category: project.category,
    role: project.role,
    impact: project.impact,
    url: project.url,
    screenshots
  }
  activeInitialIndex.value = idx
  lightboxOpen.value = true
}

const title = computed(() => page.value?.seo?.title || page.value?.title)
const description = computed(() => page.value?.seo?.description || page.value?.description)

useSeoMeta({
  title: title.value,
  ogTitle: title.value,
  description: description.value,
  ogDescription: description.value
})
</script>

<template>
  <div
    v-if="page"
    class="space-y-12 pb-8 pt-6"
  >
    <!-- Hero Header -->
    <header class="space-y-5 max-w-3xl">
      <p class="text-xs font-semibold uppercase tracking-wider text-primary">
        Engineering Case Studies
      </p>
      <h1 class="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-highlighted text-balance">
        {{ page.title }}
      </h1>
      <p class="text-base text-muted leading-relaxed">
        {{ page.description }}
      </p>
      <div
        v-if="page.links"
        class="flex flex-wrap items-center gap-3 pt-1"
      >
        <UButton
          v-for="btn in page.links"
          :key="btn.label"
          v-bind="btn"
          size="md"
          class="whitespace-nowrap shrink-0"
        />
      </div>
    </header>

    <!-- Category Filter Bar -->
    <div class="flex flex-wrap items-center gap-2 border-y border-default py-4">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        class="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        :class="activeCategory === cat
          ? 'bg-primary text-white shadow-xs'
          : 'bg-elevated/60 text-muted hover:text-highlighted'"
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <!-- Projects List -->
    <div class="space-y-10">
      <article
        v-for="project in filteredProjects"
        :key="project.title"
        class="rounded-2xl border border-default bg-default overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        <!-- Visual Media + Thumbnail Strip -->
        <div class="lg:col-span-6 bg-muted/40 p-4 sm:p-5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-default">
          <button
            type="button"
            class="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-default bg-muted cursor-pointer group"
            @click="openGallery(project, 0)"
          >
            <img
              :src="project.image"
              :alt="project.title"
              class="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            >
            <span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-medium inline-flex items-center gap-1.5">
              <UIcon
                name="i-lucide-maximize-2"
                class="size-3.5"
              />
              Inspect ({{ (project.screenshots?.length || 1) }})
            </span>
          </button>

          <div
            v-if="project.screenshots && project.screenshots.length > 1"
            class="flex items-center gap-2 overflow-x-auto pb-0.5"
          >
            <button
              v-for="(shot, sIdx) in project.screenshots.slice(0, 5)"
              :key="shot"
              type="button"
              class="w-16 h-11 rounded-md overflow-hidden border border-default shrink-0 hover:border-primary transition-colors cursor-pointer"
              @click="openGallery(project, sIdx)"
            >
              <img
                :src="shot"
                :alt="`${project.title} preview ${sIdx + 1}`"
                class="w-full h-full object-cover object-top"
              >
            </button>
          </div>
        </div>

        <!-- Case Study Narrative -->
        <div class="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div class="space-y-3">
            <p class="text-xs text-muted tabular-nums">
              <span>{{ project.category }}</span>
              <span aria-hidden="true"> · </span>
              <span>{{ new Date(project.date).getFullYear() }}</span>
              <span
                v-if="project.role"
                aria-hidden="true"
              > · </span>
              <span v-if="project.role">{{ project.role }}</span>
            </p>

            <h2 class="text-xl sm:text-2xl font-bold tracking-tight text-highlighted">
              {{ project.title }}
            </h2>

            <p class="text-sm sm:text-base text-muted leading-relaxed">
              {{ project.description }}
            </p>

            <div class="pt-2 space-y-1.5 text-xs sm:text-sm">
              <p
                v-if="project.impact"
                class="text-highlighted font-medium"
              >
                Key Outcome: <span class="font-normal text-muted">{{ project.impact }}</span>
              </p>
              <p
                v-if="project.contributors"
                class="text-highlighted font-medium"
              >
                Collaboration: <span class="font-normal text-muted">{{ project.contributors }}</span>
              </p>
              <p
                v-if="project.tags?.length"
                class="text-xs text-muted pt-1"
              >
                Stack: {{ project.tags.join(' · ') }}
              </p>
            </div>
          </div>

          <div class="pt-4 border-t border-default/70 flex flex-wrap items-center gap-3">
            <UButton
              label="Inspect Screenshots"
              icon="i-lucide-images"
              color="primary"
              variant="soft"
              size="sm"
              @click="openGallery(project, 0)"
            />
            <UButton
              v-if="project.url"
              :to="project.url"
              :target="project.url.startsWith('http') ? '_blank' : undefined"
              label="Open Live Product"
              trailing-icon="i-lucide-arrow-up-right"
              color="neutral"
              variant="outline"
              size="sm"
            />
            <UButton
              v-if="project.secondaryUrl"
              :to="project.secondaryUrl"
              target="_blank"
              :label="project.secondaryLabel || 'Learn More'"
              trailing-icon="i-lucide-external-link"
              color="neutral"
              variant="ghost"
              size="sm"
            />
          </div>
        </div>
      </article>
    </div>

    <PortfolioProjectLightbox
      v-model:open="lightboxOpen"
      :project="activeLightboxProject"
      :initial-index="activeInitialIndex"
    />
  </div>
</template>

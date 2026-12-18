<script setup lang="ts">
import { computed, ref } from 'vue'
import type { LightboxProject } from '~/components/portfolio/ProjectLightbox.vue'

definePageMeta({
  layout: 'portfolio'
})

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

const page = computed(() => {
  if (!rawPage.value) return null
  return {
    ...rawPage.value,
    ...(rawPage.value.meta || {})
  }
})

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
  const screenshots = Array.isArray(project.screenshots) && project.screenshots.length > 0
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

function isSquareGameImage(project: PortfolioProject): boolean {
  return Boolean(project.image && project.image.includes('/game'))
}

const { global } = useAppConfig()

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
  <UPage v-if="page">
    <UPageHero
      :title="page.title"
      :description="page.description"
      :ui="{
        title: 'mx-0! text-left max-w-2xl',
        description: 'mx-0! text-left max-w-2xl',
        links: 'justify-start'
      }"
    >
      <template #links>
        <div
          v-if="page.links"
          class="flex flex-wrap items-center gap-2"
        >
          <UButton
            v-if="page.links[0]"
            v-bind="page.links[0]"
          />
          <UButton
            v-if="page.links[1]"
            v-bind="page.links[1]"
          />
          <UButton
            :to="`mailto:${global.email}`"
            label="Get in Touch"
            icon="i-lucide-mail"
            color="neutral"
            variant="subtle"
          />
        </div>
      </template>
    </UPageHero>

    <UPageSection
      :ui="{
        container: 'pt-0!'
      }"
    >
      <!-- Subtle category filters -->
      <div class="flex flex-wrap items-center gap-2 pb-8 mb-2 border-b border-default/60">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          :class="activeCategory === cat
            ? 'bg-primary text-white'
            : 'bg-elevated/60 text-muted hover:text-highlighted'"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
      </div>

      <div class="divide-y divide-default/60">
        <Motion
          v-for="(project, index) in filteredProjects"
          :key="project.title"
          :initial="{ opacity: 0, transform: 'translateY(12px)' }"
          :while-in-view="{ opacity: 1, transform: 'translateY(0)' }"
          :transition="{ delay: 0.06 * index }"
          :in-view-options="{ once: true }"
        >
          <article class="group py-10 first:pt-6 last:pb-2 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
            <!-- Narrative Copy Column -->
            <div
              class="lg:col-span-6 space-y-3.5 min-w-0 order-2"
              :class="index % 2 === 1 ? 'lg:order-2' : 'lg:order-1'"
            >
              <p class="text-xs sm:text-sm text-muted tabular-nums">
                <span>{{ project.category }}</span>
                <span aria-hidden="true"> · </span>
                <span>{{ new Date(project.date || Date.now()).getFullYear() }}</span>
              </p>

              <h2 class="text-xl sm:text-2xl font-semibold tracking-tight text-highlighted leading-snug">
                {{ project.title }}
              </h2>

              <p class="text-sm sm:text-base text-muted leading-relaxed">
                {{ project.description }}
              </p>

              <p
                v-if="project.impact"
                class="text-xs sm:text-sm text-highlighted/90 leading-relaxed"
              >
                <span class="font-semibold">Impact:</span> {{ project.impact }}
              </p>

              <p
                v-if="project.tags?.length"
                class="text-xs text-muted pt-0.5"
              >
                {{ project.tags.join(' · ') }}
              </p>

              <div class="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  class="text-sm text-primary flex items-center gap-1 font-medium cursor-pointer hover:underline"
                  @click="openGallery(project, 0)"
                >
                  <span>View More</span>
                  <UIcon
                    name="i-lucide-arrow-right"
                    class="size-4 text-primary transition-transform group-hover:translate-x-1"
                  />
                </button>

                <ULink
                  v-if="project.url"
                  :to="project.url"
                  :target="project.url.startsWith('http') ? '_blank' : undefined"
                  rel="noopener noreferrer"
                  class="text-xs sm:text-sm text-muted hover:text-highlighted inline-flex items-center gap-1"
                >
                  <span>Live Link</span>
                  <UIcon
                    name="i-lucide-arrow-up-right"
                    class="size-3.5"
                  />
                </ULink>

                <ULink
                  v-if="project.secondaryUrl"
                  :to="project.secondaryUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-xs sm:text-sm text-muted hover:text-highlighted inline-flex items-center gap-1"
                >
                  <span>{{ project.secondaryLabel || 'Learn More' }}</span>
                  <UIcon
                    name="i-lucide-external-link"
                    class="size-3.5"
                  />
                </ULink>
              </div>
            </div>

            <!-- Unsquashed Responsive Image Column -->
            <div
              class="lg:col-span-6 w-full min-w-0 order-1"
              :class="index % 2 === 1 ? 'lg:order-1' : 'lg:order-2'"
            >
              <button
                type="button"
                class="block w-full aspect-[16/10] rounded-xl overflow-hidden border border-default shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                :class="isSquareGameImage(project) ? 'bg-[#262626]' : 'bg-muted'"
                @click="openGallery(project, 0)"
              >
                <img
                  :src="project.image"
                  :alt="project.title"
                  class="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                  :class="isSquareGameImage(project) ? 'object-contain p-3' : 'object-cover object-top'"
                >
              </button>
            </div>
          </article>
        </Motion>
      </div>
    </UPageSection>

    <PortfolioProjectLightbox
      v-model:open="lightboxOpen"
      :project="activeLightboxProject"
      :initial-index="activeInitialIndex"
    />
  </UPage>
</template>

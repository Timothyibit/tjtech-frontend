<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PreviewProject } from '~/components/landing/ProjectsPreview.vue'
import type { LightboxProject } from '~/components/portfolio/ProjectLightbox.vue'

definePageMeta({
  layout: 'portfolio'
})

interface PortfolioProject extends PreviewProject {
  meta?: Partial<PortfolioProject>
}

const { data: rawPage } = await useAsyncData('portfolio_index', () => {
  return queryCollection('portfolio_index').first()
})

if (!rawPage.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

const { data: rawProjects } = await useAsyncData('portfolio_home_projects', () => {
  return queryCollection('portfolio_projects').all()
})

const page = computed(() => ({
  ...rawPage.value,
  ...(rawPage.value?.meta || {})
}))

const projects = computed<PortfolioProject[]>(() => {
  const mapped = ((rawProjects.value || []) as PortfolioProject[]).map(project => ({
    ...project,
    ...(project.meta || {})
  }))
  return mapped.sort((a, b) => {
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
  })
})

const lightboxOpen = ref(false)
const activeProject = ref<LightboxProject | null>(null)
const activeInitialIndex = ref(0)

function openProjectGallery(project: PreviewProject) {
  const screenshots = Array.isArray(project.screenshots) && project.screenshots.length > 0
    ? project.screenshots
    : project.image
      ? [project.image]
      : []
  if (!screenshots.length) return

  activeProject.value = {
    title: project.title,
    category: project.category,
    role: project.role,
    impact: project.impact,
    url: project.url,
    screenshots
  }
  activeInitialIndex.value = 0
  lightboxOpen.value = true
}

function openMarqueeImage(img: { src: string, alt: string }, idx: number) {
  const all = ((page.value.hero?.images || []) as Array<{ src: string, alt: string }>).map(i => i.src)
  activeProject.value = {
    title: img.alt || 'Selected Work',
    category: 'Portfolio Preview',
    role: 'Timothy Ibitoye · T-J Technologies',
    screenshots: all
  }
  activeInitialIndex.value = idx
  lightboxOpen.value = true
}

useSeoMeta({
  title: page.value.seo?.title || page.value.title,
  ogTitle: page.value.seo?.title || page.value.title,
  description: page.value.seo?.description || page.value.description,
  ogDescription: page.value.seo?.description || page.value.description
})
</script>

<template>
  <UPage v-if="page">
    <LandingHero
      :page="page"
      @select-image="openMarqueeImage"
    />

    <UPageSection
      :ui="{
        container: 'pt-0! lg:grid lg:grid-cols-2 lg:gap-8'
      }"
    >
      <LandingAbout :page="page" />
      <LandingWorkExperience :page="page" />
    </UPageSection>

    <LandingCapabilities :page="page" />
    <LandingProjectsPreview
      :projects="projects"
      @view-project="openProjectGallery"
    />
    <LandingCredentials :page="page" />
    <LandingBlog :page="page" />
    <LandingTestimonials :page="page" />
    <LandingFAQ :page="page" />

    <UPageCTA
      v-if="page.cta"
      :title="page.cta.title"
      :description="page.cta.description"
      :links="page.cta.links"
      variant="subtle"
      class="mb-10"
    />

    <PortfolioProjectLightbox
      v-model:open="lightboxOpen"
      :project="activeProject"
      :initial-index="activeInitialIndex"
    />
  </UPage>
</template>

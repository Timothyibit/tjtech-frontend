<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PortfolioImage, PortfolioProject } from '~/types/portfolio'
import type { LightboxProject } from '~/components/portfolio/ProjectLightbox.vue'

definePageMeta({
  layout: 'portfolio'
})

const { portfolio, fetchPublicPortfolio } = usePortfolioData()

await useAsyncData('portfolio-public-data', () => fetchPublicPortfolio())

const page = computed(() => {
  const data = portfolio.value
  return {
    title: data.profile.name,
    tagline: data.profile.tagline,
    description: data.profile.description,
    profile: data.profile,
    hero: {
      links: data.hero.links,
      images: data.hero.images,
      availabilityLabel: data.profile.availabilityLabel,
      unavailableLabel: data.profile.unavailableLabel
    },
    about: data.about,
    experience: data.experience,
    capabilities: data.capabilities,
    projectsPage: data.projectsPage,
    education: data.credentials.education,
    certifications: data.credentials.certifications,
    stack: data.credentials.stack,
    credentialsMeta: {
      title: data.credentials.title,
      description: data.credentials.description
    },
    blog: data.blog,
    testimonials: data.testimonials,
    faq: data.faq,
    cta: data.cta,
    footerLinks: data.footerLinks,
    seo: data.seo.home
  }
})

const projects = computed<PortfolioProject[]>(() => {
  const list = (portfolio.value.projects || []).filter(p => p.featured !== false)
  return [...list].sort((a, b) => {
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
  })
})

const lightboxOpen = ref(false)
const activeProject = ref<LightboxProject | null>(null)
const activeInitialIndex = ref(0)

function openProjectGallery(project: PortfolioProject) {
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

function openMarqueeImage(img: PortfolioImage, idx: number) {
  const all = (page.value.hero.images || []).map(i => i.src)
  activeProject.value = {
    title: img.alt || 'Selected Work',
    category: 'Portfolio Preview',
    role: `${page.value.profile.name} · T-J Technologies`,
    screenshots: all
  }
  activeInitialIndex.value = idx
  lightboxOpen.value = true
}

useSeoMeta({
  title: () => page.value.seo?.title || page.value.title,
  ogTitle: () => page.value.seo?.title || page.value.title,
  description: () => page.value.seo?.description || page.value.description,
  ogDescription: () => page.value.seo?.description || page.value.description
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
      :title="page.projectsPage.sectionTitle"
      :description="page.projectsPage.sectionDescription"
      :explore-all-label="page.projectsPage.exploreAllLabel"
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

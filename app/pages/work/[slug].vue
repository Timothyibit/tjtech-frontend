<script setup lang="ts">
const route = useRoute()
const { portfolio, fetchPublicPortfolio } = usePortfolioData()

await useAsyncData('company-work-detail', () => fetchPublicPortfolio())

const slug = computed(() => String(route.params.slug || ''))
const projects = computed(() => portfolio.value.projects || [])
const project = computed(() => projects.value.find(p => p.id === slug.value) || null)

if (!project.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Case study not found.'
  })
}

const nextProject = computed(() => {
  if (!project.value || projects.value.length <= 1) return null
  const idx = projects.value.findIndex(p => p.id === project.value!.id)
  return projects.value[(idx + 1) % projects.value.length] || null
})

useSeoMeta({
  title: computed(() => project.value ? `${project.value.title} - Case Study | T-J Technologies` : 'Case Study'),
  description: computed(() => project.value?.description || '')
})

const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

function openGallery(index = 0) {
  lightboxIndex.value = index
  lightboxOpen.value = true
}

const isContain = computed(() => project.value?.fit === 'contain' || project.value?.id === 'assembly-endgame')
const gallery = computed(() => {
  if (!project.value) return []
  const list = project.value.screenshots?.length ? project.value.screenshots : [project.value.image]
  return Array.from(new Set(list.filter(Boolean)))
})
</script>

<template>
  <div v-if="project">
    <UContainer class="py-10 sm:py-14 max-w-5xl">
      <!-- Breadcrumb -->
      <nav
        aria-label="Breadcrumb"
        class="text-xs text-muted flex items-center gap-2 mb-6"
      >
        <NuxtLink
          to="/work"
          class="hover:text-highlighted transition-colors"
        >
          Our Work
        </NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="text-highlighted truncate">{{ project.title }}</span>
      </nav>

      <!-- Header -->
      <div class="space-y-4">
        <p class="text-xs font-medium text-primary tabular-nums">
          <span>{{ project.ownershipLabel || 'Client project' }}</span>
          <span aria-hidden="true"> · </span>
          <span>{{ project.industry || project.category }}</span>
          <template v-if="project.year">
            <span aria-hidden="true"> · </span>
            <span>{{ project.year }}</span>
          </template>
        </p>

        <h1 class="text-3xl sm:text-4xl font-bold text-highlighted tracking-tight text-balance">
          {{ project.title }}
        </h1>

        <p class="text-base sm:text-lg text-muted leading-relaxed max-w-3xl">
          {{ project.description }}
        </p>

        <div class="flex flex-wrap items-center gap-3 pt-2">
          <UButton
            v-if="project.url && project.url.startsWith('http')"
            label="Visit Website"
            :to="project.url"
            target="_blank"
            rel="noopener noreferrer"
            color="primary"
            trailing-icon="i-lucide-arrow-up-right"
          />
          <UButton
            v-else-if="project.url"
            label="Explore Platform"
            :to="project.url"
            color="primary"
            trailing-icon="i-lucide-arrow-right"
          />
          <UButton
            v-if="project.secondaryUrl"
            :label="project.secondaryLabel || 'Related Link'"
            :to="project.secondaryUrl"
            target="_blank"
            rel="noopener noreferrer"
            color="neutral"
            variant="outline"
            trailing-icon="i-lucide-arrow-up-right"
          />
          <UButton
            label="Discuss Your Project"
            to="/solutions#enquiry"
            color="neutral"
            variant="subtle"
          />
        </div>
      </div>

      <!-- Cover Image -->
      <button
        type="button"
        class="mt-8 w-full aspect-[16/9] rounded-2xl overflow-hidden border border-default block cursor-zoom-in"
        :class="project.id === 'assembly-endgame' ? 'bg-[#262626]' : 'bg-elevated/40'"
        @click="openGallery(0)"
      >
        <img
          :src="project.image"
          :alt="project.title"
          class="w-full h-full"
          :class="isContain ? 'object-contain p-4' : 'object-cover'"
        >
      </button>

      <!-- Ownership Note for Edges Africa -->
      <p
        v-if="project.id === 'edges-africa'"
        class="mt-4 text-xs text-muted"
      >
        Note: Edges Africa is an independently owned client platform built by T-J Technologies. T-J Technologies' own upcoming courses live separately under
        <NuxtLink
          to="/learn"
          class="text-primary hover:underline"
        >
          Learn
        </NuxtLink>.
      </p>

      <!-- Metadata Strip -->
      <div class="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-default py-5 text-sm">
        <div>
          <p class="text-xs text-muted">
            Ownership
          </p>
          <p class="font-medium text-highlighted mt-0.5">
            {{ project.ownershipLabel || 'Client project' }}
          </p>
        </div>
        <div>
          <p class="text-xs text-muted">
            Role
          </p>
          <p class="font-medium text-highlighted mt-0.5">
            {{ project.role }}
          </p>
        </div>
        <div v-if="project.contributors">
          <p class="text-xs text-muted">
            Collaboration
          </p>
          <p class="font-medium text-highlighted mt-0.5">
            {{ project.contributors }}
          </p>
        </div>
        <div v-else>
          <p class="text-xs text-muted">
            Category
          </p>
          <p class="font-medium text-highlighted mt-0.5">
            {{ project.industry || project.category }}
          </p>
        </div>
      </div>

      <!-- Challenge / Solution / Outcome -->
      <div class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          v-if="project.challenge"
          class="rounded-2xl border border-default bg-default p-6"
        >
          <h2 class="text-sm font-semibold text-highlighted uppercase tracking-wider mb-2">
            Challenge
          </h2>
          <p class="text-sm text-muted leading-relaxed">
            {{ project.challenge }}
          </p>
        </div>
        <div
          v-if="project.solution"
          class="rounded-2xl border border-default bg-default p-6"
        >
          <h2 class="text-sm font-semibold text-highlighted uppercase tracking-wider mb-2">
            Solution
          </h2>
          <p class="text-sm text-muted leading-relaxed">
            {{ project.solution }}
          </p>
        </div>
        <div
          v-if="project.outcome || project.impact"
          class="rounded-2xl border border-default bg-default p-6"
        >
          <h2 class="text-sm font-semibold text-highlighted uppercase tracking-wider mb-2">
            Outcome
          </h2>
          <p class="text-sm text-muted leading-relaxed">
            {{ project.outcome || project.impact }}
          </p>
        </div>
      </div>

      <!-- Technology Stack -->
      <div
        v-if="project.tags?.length"
        class="mt-10"
      >
        <h2 class="text-sm font-semibold text-highlighted mb-2">
          Technology &amp; Focus Areas
        </h2>
        <p class="text-sm text-muted">
          {{ project.tags.join(' · ') }}
        </p>
      </div>

      <!-- Testimonial -->
      <div
        v-if="project.testimonialQuote"
        class="mt-10 rounded-2xl border border-default bg-elevated/30 p-6 sm:p-8"
      >
        <blockquote class="text-base sm:text-lg text-highlighted leading-relaxed before:content-[open-quote] after:content-[close-quote]">
          {{ project.testimonialQuote }}
        </blockquote>
        <p
          v-if="project.testimonialAuthor"
          class="text-sm text-muted mt-4"
        >
          {{ project.testimonialAuthor }}
        </p>
      </div>

      <!-- Screenshot Gallery -->
      <div
        v-if="gallery.length > 1"
        class="mt-12"
      >
        <h2 class="text-lg font-semibold text-highlighted mb-4">
          Project Gallery
        </h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <button
            v-for="(shot, idx) in gallery"
            :key="shot"
            type="button"
            class="aspect-[16/10] rounded-xl overflow-hidden border border-default bg-elevated/30 hover:opacity-95 transition-opacity cursor-zoom-in"
            :class="project.id === 'assembly-endgame' ? 'bg-[#262626]' : ''"
            @click="openGallery(idx)"
          >
            <img
              :src="shot"
              :alt="`${project.title} screenshot ${idx + 1}`"
              loading="lazy"
              decoding="async"
              class="w-full h-full"
              :class="isContain ? 'object-contain p-2' : 'object-cover'"
            >
          </button>
        </div>
      </div>

      <!-- Footer Navigation -->
      <div class="mt-14 pt-8 border-t border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <UButton
          label="Back to Our Work"
          to="/work"
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-left"
        />
        <NuxtLink
          v-if="nextProject"
          :to="`/work/${nextProject.id}`"
          class="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <span>Next Case Study: {{ nextProject.title }}</span>
          <UIcon
            name="i-lucide-arrow-right"
            class="size-4"
          />
        </NuxtLink>
      </div>
    </UContainer>

    <PortfolioProjectLightbox
      v-model:open="lightboxOpen"
      :project="{
        title: project.title,
        category: project.ownershipLabel || project.category,
        role: project.role,
        impact: project.outcome || project.impact,
        url: project.url,
        screenshots: gallery
      }"
      :initial-index="lightboxIndex"
    />
  </div>
</template>

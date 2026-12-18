<script setup lang="ts">
import { computed, ref } from 'vue'
import type { LightboxProject } from '~/components/portfolio/ProjectLightbox.vue'

definePageMeta({
  layout: 'portfolio'
})

const { global } = useAppConfig()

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

function openProjectGallery(project: PortfolioProject, startIndex = 0) {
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
  activeInitialIndex.value = startIndex
  lightboxOpen.value = true
}

function openMarqueeScreenshot(img: { src: string, alt: string }, idx: number) {
  const images = (page.value.hero?.images || []) as Array<{ src: string, alt: string }>
  const allShots = images.map(i => i.src)
  activeProject.value = {
    title: img.alt || 'Selected Engineering Work',
    category: 'Platform Showcase',
    role: 'Timothy Ibitoye · T-J Technologies Limited',
    screenshots: allShots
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
  <div
    v-if="page"
    class="space-y-20 pb-8"
  >
    <!-- 1. Executive Split Hero with Centered Portrait -->
    <section class="pt-4 sm:pt-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- Left: Executive Typography & Actions -->
        <div class="lg:col-span-7 space-y-6">
          <p class="text-xs sm:text-sm font-medium text-muted">
            <span>{{ page.hero?.location }}</span>
            <span aria-hidden="true"> · </span>
            <span class="text-primary">{{ page.hero?.availability }}</span>
          </p>

          <div class="space-y-3">
            <h1 class="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-highlighted text-balance leading-[1.12]">
              {{ page.title }}
            </h1>
            <p class="text-base sm:text-lg font-medium text-highlighted/90 leading-snug text-balance">
              {{ page.description }}
            </p>
            <p class="text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
              {{ page.hero?.summary }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 pt-1">
            <UButton
              v-for="link in page.hero?.links"
              :key="link.label"
              v-bind="link"
              size="md"
              class="whitespace-nowrap shrink-0"
            />
          </div>

          <!-- Direct Marketplace & Profile Links -->
          <div class="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-default/60">
            <NuxtLink
              v-for="profile in page.hero?.profiles"
              :key="profile.label"
              :to="profile.to"
              :target="profile.to.startsWith('http') ? '_blank' : undefined"
              :rel="profile.to.startsWith('http') ? 'noopener noreferrer' : undefined"
              class="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted hover:text-highlighted transition-colors py-1.5"
            >
              <UIcon
                :name="profile.icon"
                class="size-4 shrink-0"
              />
              <span>{{ profile.label }}</span>
            </NuxtLink>
          </div>
        </div>

        <!-- Right: Properly Centered Executive Portrait -->
        <div class="lg:col-span-5 flex flex-col items-center">
          <div class="w-full max-w-[340px] sm:max-w-[360px] rounded-2xl overflow-hidden border border-default bg-elevated shadow-sm">
            <div class="aspect-[4/5] w-full overflow-hidden bg-muted">
              <img
                :src="global.picture?.light"
                :alt="global.picture?.alt"
                class="w-full h-full object-cover object-[50%_15%]"
              >
            </div>
            <div class="px-4 py-3 border-t border-default/70 flex items-center justify-between gap-3 bg-default">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-highlighted truncate">
                  Timothy Ibitoye
                </p>
                <p class="text-xs text-muted truncate">
                  B.Sc. Computer Science · Founder, T-J Tech
                </p>
              </div>
              <NuxtLink
                to="https://timothyibitoye.cv/"
                target="_blank"
                rel="noopener noreferrer"
                class="text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0"
              >
                CV →
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <!-- Full-Width 4-Column KPI Row -->
      <div class="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-default py-6">
        <div
          v-for="metric in page.hero?.metrics"
          :key="metric.label"
          class="space-y-1"
        >
          <p class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted tabular-nums">
            {{ metric.value }}
          </p>
          <p class="text-xs sm:text-sm text-muted leading-snug">
            {{ metric.label }}
          </p>
        </div>
      </div>

      <!-- Real Shipped Work Showcase Strip -->
      <div class="mt-8">
        <div class="flex items-center justify-between mb-3">
          <p class="text-xs font-medium text-muted">
            Click any product interface preview to inspect in full detail
          </p>
          <NuxtLink
            to="/portfolio/projects"
            class="text-xs font-medium text-primary hover:underline"
          >
            All Projects →
          </NuxtLink>
        </div>
        <UMarquee
          pause-on-hover
          class="py-2 [--duration:45s]"
        >
          <button
            v-for="(img, idx) in page.hero?.images"
            :key="img.src"
            type="button"
            class="group relative w-64 sm:w-72 aspect-[16/10] rounded-xl overflow-hidden border border-default bg-muted shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            @click="openMarqueeScreenshot(img, idx)"
          >
            <img
              :src="img.src"
              :alt="img.alt"
              class="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            >
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
              <p class="text-xs font-medium text-white truncate">
                {{ img.alt }}
              </p>
            </div>
          </button>
        </UMarquee>
      </div>
    </section>

    <!-- 2. Multidisciplinary Practice & Core Capabilities -->
    <section
      id="capabilities"
      class="space-y-8"
    >
      <div class="max-w-3xl space-y-3">
        <p class="text-xs font-semibold uppercase tracking-wider text-primary">
          Core Practice
        </p>
        <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted text-balance">
          {{ page.about?.title }}
        </h2>
        <p class="text-sm sm:text-base text-muted leading-relaxed">
          {{ page.about?.summary }}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="pillar in page.about?.pillars"
          :key="pillar.number"
          class="p-5 rounded-xl border border-default bg-elevated/40 space-y-2.5"
        >
          <p class="text-xs font-mono font-semibold text-primary tabular-nums">
            {{ pillar.number }}.
          </p>
          <h3 class="text-base font-semibold text-highlighted">
            {{ pillar.title }}
          </h3>
          <p class="text-sm text-muted leading-relaxed">
            {{ pillar.description }}
          </p>
        </div>
      </div>
    </section>

    <!-- 3. Featured Projects Showcase -->
    <section
      id="projects"
      class="space-y-8"
    >
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div class="space-y-2 max-w-2xl">
          <p class="text-xs font-semibold uppercase tracking-wider text-primary">
            Selected Works
          </p>
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted">
            Shipped Platforms & Engineering Systems
          </h2>
        </div>
        <UButton
          to="/portfolio/projects"
          label="Open Full Project Archive"
          variant="outline"
          color="neutral"
          trailing-icon="i-lucide-arrow-right"
          class="self-start sm:self-auto whitespace-nowrap shrink-0"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article
          v-for="(project, idx) in projects.slice(0, 6)"
          :key="project.title"
          class="group rounded-2xl border border-default bg-default overflow-hidden flex flex-col transition-colors hover:border-primary/50"
          :class="idx === 0 || idx === 1 ? 'md:col-span-1' : ''"
        >
          <button
            type="button"
            class="relative aspect-[16/10] w-full overflow-hidden bg-muted cursor-pointer text-left"
            @click="openProjectGallery(project, 0)"
          >
            <img
              :src="project.image"
              :alt="project.title"
              class="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            >
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />
            <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
              <span class="text-xs font-medium truncate">
                {{ project.category }} · {{ new Date(project.date).getFullYear() }}
              </span>
              <span class="text-xs font-medium bg-black/65 backdrop-blur-sm px-2.5 py-1 rounded-md inline-flex items-center gap-1 shrink-0">
                <UIcon
                  name="i-lucide-images"
                  class="size-3.5"
                />
                {{ (project.screenshots?.length || 1) }} {{ (project.screenshots?.length || 1) === 1 ? 'Screen' : 'Screens' }}
              </span>
            </div>
          </button>

          <div class="p-5 flex-1 flex flex-col justify-between gap-4">
            <div class="space-y-2">
              <p class="text-xs text-muted">
                {{ project.role }}
              </p>
              <h3 class="text-lg font-semibold text-highlighted leading-snug">
                {{ project.title }}
              </h3>
              <p class="text-sm text-muted leading-relaxed">
                {{ project.description }}
              </p>
              <p
                v-if="project.impact"
                class="text-xs font-medium text-highlighted/90 pt-1"
              >
                Outcome: {{ project.impact }}
              </p>
            </div>

            <div class="pt-3 border-t border-default/70 flex flex-wrap items-center justify-between gap-3">
              <p class="text-xs text-muted truncate max-w-[65%]">
                {{ (project.tags || []).slice(0, 4).join(' · ') }}
              </p>
              <div class="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  class="text-xs font-medium text-highlighted hover:text-primary transition-colors cursor-pointer"
                  @click="openProjectGallery(project, 0)"
                >
                  Inspect UI
                </button>
                <NuxtLink
                  v-if="project.url"
                  :to="project.url"
                  :target="project.url.startsWith('http') ? '_blank' : undefined"
                  :rel="project.url.startsWith('http') ? 'noopener noreferrer' : undefined"
                  class="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                >
                  Live
                  <UIcon
                    name="i-lucide-arrow-up-right"
                    class="size-3.5"
                  />
                </NuxtLink>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 4. Experience Timeline & Education -->
    <section
      id="experience"
      class="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-default pt-14"
    >
      <!-- Experience -->
      <div class="lg:col-span-7 space-y-6">
        <div class="space-y-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-primary">
            Career Track
          </p>
          <h2 class="text-2xl font-bold tracking-tight text-highlighted">
            {{ page.experience?.title }}
          </h2>
        </div>

        <div class="divide-y divide-default border-y border-default">
          <div
            v-for="item in page.experience?.items"
            :key="`${item.position}-${item.company.name}`"
            class="py-5 space-y-2"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="text-base font-semibold text-highlighted">
                {{ item.position }}
              </h3>
              <span class="text-xs font-mono text-muted tabular-nums">
                {{ item.date }}
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
              <NuxtLink
                :to="item.company.url"
                target="_blank"
                rel="noopener noreferrer"
                class="font-medium text-highlighted hover:text-primary transition-colors inline-flex items-center gap-1"
              >
                <UIcon
                  :name="item.company.logo"
                  class="size-3.5"
                  :style="{ color: item.company.color }"
                />
                <span>{{ item.company.name }}</span>
              </NuxtLink>
              <span aria-hidden="true">·</span>
              <span>{{ item.location }}</span>
            </div>
            <p class="text-sm text-muted leading-relaxed">
              {{ item.highlights }}
            </p>
          </div>
        </div>
      </div>

      <!-- Education + Stack Matrix -->
      <div class="lg:col-span-5 space-y-8">
        <div class="p-6 rounded-2xl border border-default bg-elevated/40 space-y-4">
          <p class="text-xs font-semibold uppercase tracking-wider text-primary">
            Education & Campus Leadership
          </p>
          <div>
            <h3 class="text-lg font-semibold text-highlighted">
              {{ page.education?.institution }}
            </h3>
            <p class="text-sm font-medium text-highlighted/85">
              {{ page.education?.degree }}
            </p>
            <p class="text-xs text-muted tabular-nums mt-0.5">
              {{ page.education?.period }}
            </p>
          </div>
          <ul class="space-y-1.5 text-sm text-muted pt-2 border-t border-default/60">
            <li
              v-for="act in page.education?.activities"
              :key="act"
            >
              • {{ act }}
            </li>
          </ul>
        </div>

        <div class="p-6 rounded-2xl border border-default bg-default space-y-4">
          <p class="text-xs font-semibold uppercase tracking-wider text-primary">
            Technical Stack
          </p>
          <div class="space-y-3.5">
            <div
              v-for="group in page.stack"
              :key="group.group"
              class="space-y-1"
            >
              <h4 class="text-xs font-semibold text-highlighted">
                {{ group.group }}
              </h4>
              <p class="text-xs sm:text-sm text-muted leading-relaxed">
                {{ group.items }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. Verified Licenses & Certifications (8 Credentials) -->
    <section
      id="certifications"
      class="space-y-6 border-t border-default pt-14"
    >
      <div class="space-y-1.5 max-w-2xl">
        <p class="text-xs font-semibold uppercase tracking-wider text-primary">
          Verified Credentials
        </p>
        <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted">
          Licenses & Industry Certifications
        </h2>
        <p class="text-sm text-muted">
          Continuous specialization across LLM agents, cloud computing, identity security, machine learning, and technical leadership.
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="cert in page.certifications"
          :key="cert.title"
          class="p-4 rounded-xl border border-default bg-default flex flex-col justify-between gap-3"
        >
          <div class="space-y-1.5">
            <p class="text-xs text-muted tabular-nums">
              {{ cert.issuer }} · {{ cert.issued }}
            </p>
            <h3 class="text-sm font-semibold text-highlighted leading-snug">
              {{ cert.title }}
            </h3>
            <p class="text-xs text-muted leading-relaxed">
              {{ cert.focus }}
            </p>
          </div>
          <p class="text-[11px] font-mono text-muted/90 pt-2 border-t border-default/60 truncate">
            ID: {{ cert.credentialId }}
          </p>
        </div>
      </div>
    </section>

    <!-- 6. Authentic Partner & Client Reviews (Black Professional Portraits) -->
    <section
      id="reviews"
      class="space-y-8 border-t border-default pt-14"
    >
      <div class="space-y-1.5 max-w-2xl">
        <p class="text-xs font-semibold uppercase tracking-wider text-primary">
          Client & Collaborator Reviews
        </p>
        <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted">
          Trusted By Founders, Ministries & Engineering Leads
        </h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <figure
          v-for="review in page.testimonials"
          :key="review.author.name"
          class="p-6 rounded-2xl border border-default bg-elevated/35 flex flex-col justify-between gap-5"
        >
          <div class="space-y-2.5">
            <p class="text-xs font-medium text-primary">
              {{ review.project }}
            </p>
            <blockquote class="text-sm text-highlighted/90 leading-relaxed">
              “{{ review.quote }}”
            </blockquote>
          </div>

          <figcaption class="flex items-center gap-3.5 pt-3 border-t border-default/60">
            <img
              :src="review.author.avatar.src"
              :alt="review.author.avatar.alt || review.author.name"
              class="size-12 rounded-full object-cover object-top border border-default shrink-0"
            >
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted truncate">
                {{ review.author.name }}
              </p>
              <p class="text-xs text-muted leading-snug">
                {{ review.author.description }}
              </p>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- 7. FAQ -->
    <section
      v-if="page.faq"
      class="border-t border-default pt-14"
    >
      <div class="max-w-3xl space-y-6">
        <div class="space-y-1.5">
          <p class="text-xs font-semibold uppercase tracking-wider text-primary">
            Working Together
          </p>
          <h2 class="text-2xl font-bold tracking-tight text-highlighted">
            {{ page.faq.title }}
          </h2>
          <p class="text-sm text-muted">
            {{ page.faq.description }}
          </p>
        </div>

        <div class="space-y-6">
          <div
            v-for="cat in page.faq.categories"
            :key="cat.title"
            class="space-y-3"
          >
            <h3 class="text-sm font-semibold text-highlighted">
              {{ cat.title }}
            </h3>
            <UAccordion
              :items="cat.questions"
              trailing-icon="i-lucide-plus"
              :ui="{
                item: 'border border-default rounded-xl mb-2 px-4',
                trigger: 'py-3.5 text-sm font-medium text-highlighted',
                body: 'pb-4 text-sm text-muted leading-relaxed'
              }"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- 8. Executive Contact & Hire Callout -->
    <section class="rounded-2xl border border-default bg-elevated/50 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      <div class="space-y-2 max-w-2xl">
        <h2 class="text-2xl font-bold tracking-tight text-highlighted">
          Let’s Architect Your Next Product
        </h2>
        <p class="text-sm sm:text-base text-muted leading-relaxed">
          Available for technical project management, full-stack software delivery, UI/UX design systems, AI workflow implementation, and security audits.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-3 shrink-0">
        <UButton
          to="mailto:timothyibit@gmail.com"
          label="Email Timothy"
          icon="i-lucide-mail"
          color="primary"
          size="md"
        />
        <UButton
          to="https://www.linkedin.com/in/timothyibit/"
          target="_blank"
          label="LinkedIn"
          icon="i-simple-icons-linkedin"
          color="neutral"
          variant="outline"
          size="md"
        />
        <UButton
          to="https://www.fiverr.com/timothyibit"
          target="_blank"
          label="Fiverr"
          icon="i-simple-icons-fiverr"
          color="neutral"
          variant="subtle"
          size="md"
        />
      </div>
    </section>

    <PortfolioProjectLightbox
      v-model:open="lightboxOpen"
      :project="activeProject"
      :initial-index="activeInitialIndex"
    />
  </div>
</template>

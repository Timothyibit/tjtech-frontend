<script setup lang="ts">
import { MotionConfig } from 'motion-v'

const { site } = useSiteContent()
const { portfolio, fetchPublicPortfolio } = usePortfolioData()

await useAsyncData('company-work-portfolio', () => fetchPublicPortfolio())

const seo = computed(() => site.value.seo.work)
const title = computed(() => seo.value?.title || 'Client Projects & Case Studies - T-J Technologies')
const description = computed(() => seo.value?.description || 'Discover digital platforms, applications and client case studies delivered by T-J Technologies.')

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const activeFilter = ref<'all' | 'client' | 'tj-product' | 'collaborative'>('all')

const filterTabs = [
  { key: 'all', label: 'All' },
  { key: 'client', label: 'Client Projects' },
  { key: 'tj-product', label: 'T-J Products' },
  { key: 'collaborative', label: 'Collaborative Projects' }
] as const

const projects = computed(() => portfolio.value.projects || [])

const filteredProjects = computed(() => {
  if (activeFilter.value === 'all') return projects.value
  return projects.value.filter(p => (p.ownershipType || 'client') === activeFilter.value)
})

function isContainFit(project: { id: string, fit?: 'cover' | 'contain' }) {
  return project.fit === 'contain' || project.id === 'assembly-endgame'
}
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="overflow-x-clip">
      <UPageHero
        headline="Our Work"
        title="Real challenges. Practical solutions."
        description="Explore the software, digital products and client platforms we've designed and delivered."
      >
        <template #top>
          <HeroBackground />
        </template>
      </UPageHero>

      <UContainer class="pb-20">
        <!-- Ownership Filter Controls -->
        <div
          class="flex flex-wrap items-center justify-center gap-2 mb-10"
          role="tablist"
          aria-label="Filter projects by ownership"
        >
          <UButton
            v-for="tab in filterTabs"
            :key="tab.key"
            role="tab"
            :aria-selected="activeFilter === tab.key"
            :label="tab.label"
            size="sm"
            :color="activeFilter === tab.key ? 'primary' : 'neutral'"
            :variant="activeFilter === tab.key ? 'solid' : 'outline'"
            class="whitespace-nowrap"
            @click="activeFilter = tab.key"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Motion
            v-for="(project, idx) in filteredProjects"
            :key="project.id"
            :initial="{ opacity: 0, y: 14 }"
            :while-in-view="{ opacity: 1, y: 0 }"
            :viewport="{ once: true, amount: 'some' }"
            :transition="{ duration: 0.3, delay: (idx % 2) * 0.05, ease: [0.22, 1, 0.36, 1] }"
            class="group flex flex-col rounded-2xl border border-default bg-default overflow-hidden transition-shadow hover:shadow-md"
          >
            <NuxtLink
              :to="`/work/${project.id}`"
              class="block aspect-[16/10] w-full overflow-hidden border-b border-default/60"
              :class="project.id === 'assembly-endgame' ? 'bg-[#262626]' : 'bg-elevated/40'"
            >
              <img
                :src="project.image"
                :alt="project.title"
                loading="lazy"
                decoding="async"
                class="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]"
                :class="isContainFit(project) ? 'object-contain p-3' : 'object-cover'"
              >
            </NuxtLink>

            <div class="p-6 flex flex-col flex-1">
              <p class="text-xs text-muted mb-2 tabular-nums">
                <span>{{ project.ownershipLabel || 'Client project' }}</span>
                <span aria-hidden="true"> · </span>
                <span>{{ project.industry || project.category }}</span>
                <template v-if="project.year">
                  <span aria-hidden="true"> · </span>
                  <span>{{ project.year }}</span>
                </template>
              </p>

              <h2 class="text-lg sm:text-xl font-semibold text-highlighted leading-snug">
                <NuxtLink
                  :to="`/work/${project.id}`"
                  class="hover:text-primary transition-colors"
                >
                  {{ project.title }}
                </NuxtLink>
              </h2>

              <p class="text-sm text-muted leading-relaxed mt-2.5 flex-1">
                {{ project.description }}
              </p>

              <p
                v-if="project.tags?.length"
                class="text-xs text-muted mt-4 pt-4 border-t border-default/50"
              >
                {{ project.tags.slice(0, 4).join(' · ') }}
              </p>

              <div class="mt-5 flex flex-wrap items-center gap-3">
                <UButton
                  label="View Case Study"
                  :to="`/work/${project.id}`"
                  color="primary"
                  variant="subtle"
                  size="sm"
                  trailing-icon="i-lucide-arrow-right"
                />
                <UButton
                  v-if="project.url && project.url.startsWith('http')"
                  label="Visit Website"
                  :to="project.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  trailing-icon="i-lucide-arrow-up-right"
                />
              </div>
            </div>
          </Motion>
        </div>

        <p
          v-if="!filteredProjects.length"
          class="text-center text-sm text-muted py-12"
        >
          No projects match this filter yet.
        </p>

        <div class="mt-16 rounded-2xl border border-default bg-elevated/30 p-8 text-center">
          <h2 class="text-2xl font-semibold text-highlighted">
            Have a project in mind?
          </h2>
          <p class="text-sm text-muted mt-2 max-w-xl mx-auto">
            Let's discuss your goals and scope a practical digital solution tailored to your team.
          </p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            <UButton
              label="Discuss Your Project"
              to="/solutions#enquiry"
              color="primary"
              size="lg"
              trailing-icon="i-lucide-arrow-right"
            />
            <UButton
              label="Meet Our Founder"
              to="/portfolio"
              color="neutral"
              variant="outline"
              size="lg"
            />
          </div>
        </div>
      </UContainer>
    </div>
  </MotionConfig>
</template>

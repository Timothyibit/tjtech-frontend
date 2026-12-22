<script setup lang="ts">
import { LayoutGroup } from 'motion-v'
import { ref } from 'vue'

interface PillarItem {
  id: 'digital' | 'education' | 'hardware'
  label: string
  status: string
  title: string
  description: string
  icon: string
  ctaLabel: string
  ctaTo: string
  highlights: string[]
}

const pillars: PillarItem[] = [
  {
    id: 'digital',
    label: 'Digital',
    status: 'Available',
    title: 'Software, digital products & tailored solutions',
    description: 'Practical web applications, AI-powered workflows and digital tools built around the way people work.',
    icon: 'i-lucide-layers',
    ctaLabel: 'Explore Products',
    ctaTo: '/products',
    highlights: ['Custom web & mobile apps', 'AI assistants & automation', 'Protected digital downloads']
  },
  {
    id: 'education',
    label: 'Education',
    status: 'Expanding',
    title: 'Practical courses & digital skills',
    description: 'Structured learning resources and exercises delivered through your T-J Technologies account.',
    icon: 'i-lucide-graduation-cap',
    ctaLabel: 'Explore Insights',
    ctaTo: '/blog',
    highlights: ['Hands-on project guides', 'Self-paced skill building', 'My Learning progress tracking']
  },
  {
    id: 'hardware',
    label: 'Hardware',
    status: 'Planned',
    title: 'Physical tools to put knowledge to work',
    description: 'Future computing equipment and accessories designed to complement our software and learning offerings.',
    icon: 'i-lucide-cpu',
    ctaLabel: 'Follow Updates',
    ctaTo: '/changelog',
    highlights: ['Workstations & tools', 'Practical accessories', 'Human product advice']
  }
]

const activeId = ref<PillarItem['id']>('digital')
const activePillar = computed(() => pillars.find(p => p.id === activeId.value) || pillars[0])
</script>

<template>
  <Motion
    :initial="{ opacity: 0, y: 18, scale: 0.98 }"
    :animate="{ opacity: 1, y: 0, scale: 1 }"
    :transition="{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }"
    class="relative w-full max-w-4xl mx-auto"
  >
    <UPageCard
      variant="subtle"
      class="rounded-2xl overflow-hidden border border-default shadow-sm"
    >
      <div class="relative p-5 sm:p-7">
        <!-- Subtle animated background grid -->
        <div
          class="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.08]"
          aria-hidden="true"
        >
          <svg
            class="h-full w-full stroke-current"
            fill="none"
          >
            <defs>
              <pattern
                id="tj-hero-grid"
                x="0"
                y="0"
                width="28"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M28 0H0V28"
                  stroke-width="1"
                />
              </pattern>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="url(#tj-hero-grid)"
            />
          </svg>
        </div>

        <div class="relative space-y-6">
          <!-- Pillar selector -->
          <LayoutGroup id="tj-hero-pillar-switcher">
            <div class="grid grid-cols-3 gap-2 sm:gap-3">
              <button
                v-for="pillar in pillars"
                :key="pillar.id"
                type="button"
                class="group relative overflow-hidden text-left rounded-xl border px-3 py-3 sm:px-4 sm:py-3.5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                :class="activeId === pillar.id
                  ? 'border-primary/60 shadow-xs -translate-y-0.5'
                  : 'border-default/70 bg-default/60 hover:border-primary/30 hover:bg-elevated/60'"
                @click="activeId = pillar.id"
              >
                <Motion
                  v-if="activeId === pillar.id"
                  layout-id="tj-hero-pillar-pill"
                  :transition="{ type: 'spring', stiffness: 360, damping: 30 }"
                  class="pointer-events-none absolute inset-0 bg-primary/8"
                />
                <div class="relative flex items-center justify-between gap-2 mb-1.5">
                  <UIcon
                    :name="pillar.icon"
                    class="size-4 sm:size-5 transition-transform duration-200 group-hover:scale-110"
                    :class="activeId === pillar.id ? 'text-primary' : 'text-muted'"
                  />
                  <span class="hidden sm:inline text-[11px] font-medium text-muted">
                    {{ pillar.status }}
                  </span>
                </div>
                <p class="relative text-xs sm:text-sm font-semibold text-highlighted">
                  {{ pillar.label }}
                </p>
              </button>
            </div>
          </LayoutGroup>

          <!-- Active pillar animated detail -->
          <Transition
            mode="out-in"
            enter-active-class="transition-all duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-1.5"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-1"
          >
            <div
              :key="activePillar.id"
              class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center rounded-xl border border-default/60 bg-default/80 p-5"
            >
              <div class="md:col-span-7 space-y-2.5 text-left">
                <p class="text-xs font-medium text-primary">
                  {{ activePillar.label }} · {{ activePillar.status }}
                </p>
                <h3 class="text-lg sm:text-xl font-semibold text-highlighted leading-snug">
                  {{ activePillar.title }}
                </h3>
                <p class="text-sm text-muted leading-relaxed">
                  {{ activePillar.description }}
                </p>
                <div class="pt-1">
                  <UButton
                    :to="activePillar.ctaTo"
                    :label="activePillar.ctaLabel"
                    color="neutral"
                    variant="outline"
                    size="sm"
                    trailing-icon="i-lucide-arrow-right"
                  />
                </div>
              </div>

              <div class="md:col-span-5 space-y-2">
                <div
                  v-for="(point, i) in activePillar.highlights"
                  :key="point"
                  class="flex items-center gap-2.5 rounded-lg border border-default/60 bg-elevated/50 px-3.5 py-2.5 text-xs sm:text-sm text-highlighted transition-transform duration-200 hover:translate-x-1"
                  :style="{ transitionDelay: `${i * 20}ms` }"
                >
                  <UIcon
                    name="i-lucide-check-circle-2"
                    class="size-4 text-primary shrink-0"
                  />
                  <span>{{ point }}</span>
                </div>
              </div>
            </div>
          </Transition>

          <!-- Connecting support bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-muted border-t border-default/50">
            <span class="inline-flex items-center gap-1.5">
              <UIcon
                name="i-lucide-headphones"
                class="size-3.5 text-primary"
              />
              Human support connects every pillar — clear guidance whenever you need it.
            </span>
            <NuxtLink
              to="/chat"
              class="font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              Contact Support
              <UIcon
                name="i-lucide-arrow-right"
                class="size-3"
              />
            </NuxtLink>
          </div>
        </div>
      </div>
    </UPageCard>
  </Motion>
</template>

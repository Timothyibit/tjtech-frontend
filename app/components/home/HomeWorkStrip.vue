<script setup lang="ts">
interface ShowcaseShot {
  src: string
  title: string
  subtitle: string
  tag: string
  fit?: 'cover' | 'contain'
  bgClass?: string
}

const isPaused = ref(false)
const selectedShot = ref<ShowcaseShot | null>(null)
const isModalOpen = ref(false)

const rowOne: ShowcaseShot[] = [
  {
    src: '/assets/aistudio/home_b993fb65.png',
    title: 'Edges Africa',
    subtitle: 'Public Learning Platform',
    tag: 'Client project'
  },
  {
    src: '/assets/aistudio/bg3_0ed03a66.png',
    title: 'Big Dream Homes',
    subtitle: 'Property Listings (Light)',
    tag: 'Client project'
  },
  {
    src: '/assets/aistudio/tr_Home_Page_51287f3d.png',
    title: 'TrendNarra',
    subtitle: 'Editorial Publishing Home',
    tag: 'Client project'
  },
  {
    src: '/assets/aistudio/std_dash_17fd63db.png',
    title: 'Edges Africa',
    subtitle: 'Student Dashboard',
    tag: 'Client project'
  },
  {
    src: '/assets/aistudio/bg5_f4da9a2e.png',
    title: 'Big Dream Homes',
    subtitle: 'Operations Dashboard',
    tag: 'Client project'
  }
]

const rowTwo: ShowcaseShot[] = [
  {
    src: '/assets/aistudio/Course_Builder_e540c593.png',
    title: 'Edges Africa',
    subtitle: 'Curriculum Authoring',
    tag: 'Client project'
  },
  {
    src: '/assets/aistudio/bg4_b7f8c480.png',
    title: 'Big Dream Homes',
    subtitle: 'Property Listings (Dark)',
    tag: 'Client project'
  },
  {
    src: '/assets/aistudio/course_play_12260367.png',
    title: 'Edges Africa',
    subtitle: 'Lesson & Quiz Flow',
    tag: 'Client project'
  },
  {
    src: '/assets/aistudio/game1_0290bf38.png',
    title: 'Assembly: Endgame',
    subtitle: 'Interactive Deduction Game',
    tag: 'Portfolio project',
    fit: 'contain',
    bgClass: 'bg-[#262626]'
  },
  {
    src: '/assets/aistudio/bg6_4839d36e.png',
    title: 'Big Dream Homes',
    subtitle: 'Inspection & Inquiry CRM',
    tag: 'Client project'
  }
]

function openShot(shot: ShowcaseShot) {
  selectedShot.value = shot
  isModalOpen.value = true
}
</script>

<template>
  <div class="relative overflow-hidden py-6">
    <!-- Header + Accessibility Pause/Resume Toggle -->
    <div class="mx-auto mb-5 flex max-w-(--ui-container) flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <div>
        <p class="text-xs font-medium uppercase tracking-wider text-primary">
          Product Interfaces
        </p>
        <p class="text-sm text-muted">
          Click any screen to inspect the interface up close.
        </p>
      </div>

      <UButton
        :icon="isPaused ? 'i-lucide-play' : 'i-lucide-pause'"
        :label="isPaused ? 'Resume motion' : 'Pause motion'"
        color="neutral"
        variant="subtle"
        size="xs"
        :aria-pressed="isPaused"
        @click="isPaused = !isPaused"
      />
    </div>

    <!-- Slightly Tilted Dual-Lane Marquee Inspired by Daytake -->
    <div
      class="relative -mx-4 space-y-4 overflow-hidden py-3 sm:-rotate-[0.75deg]"
      :class="{ 'tj-strip-paused': isPaused }"
    >
      <!-- Edge Fade Masks -->
      <div
        class="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[var(--ui-bg)] to-transparent sm:w-24"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[var(--ui-bg)] to-transparent sm:w-24"
        aria-hidden="true"
      />

      <!-- Lane 1: Drift Left -->
      <div class="tj-strip-lane flex w-max gap-4 tj-drift-left">
        <div
          v-for="dup in 2"
          :key="`r1-${dup}`"
          class="flex shrink-0 gap-4"
          :aria-hidden="dup === 2"
        >
          <button
            v-for="shot in rowOne"
            :key="`${dup}-${shot.src}`"
            type="button"
            :tabindex="dup === 2 ? -1 : 0"
            class="group relative w-[250px] shrink-0 overflow-hidden rounded-xl border border-default bg-default text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-primary/45 hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-[300px]"
            @click="openShot(shot)"
          >
            <div
              class="aspect-[16/10] w-full overflow-hidden border-b border-default/60"
              :class="shot.bgClass || 'bg-elevated'"
            >
              <img
                :src="shot.src"
                :alt="`${shot.title} — ${shot.subtitle}`"
                loading="lazy"
                decoding="async"
                width="300"
                height="188"
                class="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                :class="shot.fit === 'contain' ? 'object-contain p-1.5' : 'object-cover object-top'"
              >
            </div>
            <div class="flex items-center justify-between gap-2 px-3 py-2">
              <div class="min-w-0">
                <p class="truncate text-xs font-semibold text-highlighted">
                  {{ shot.title }}
                </p>
                <p class="truncate text-[11px] text-muted">
                  {{ shot.subtitle }}
                </p>
              </div>
              <UIcon
                name="i-lucide-expand"
                class="size-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
              />
            </div>
          </button>
        </div>
      </div>

      <!-- Lane 2: Drift Right -->
      <div class="tj-strip-lane flex w-max gap-4 tj-drift-right">
        <div
          v-for="dup in 2"
          :key="`r2-${dup}`"
          class="flex shrink-0 gap-4"
          :aria-hidden="dup === 2"
        >
          <button
            v-for="shot in rowTwo"
            :key="`${dup}-${shot.src}`"
            type="button"
            :tabindex="dup === 2 ? -1 : 0"
            class="group relative w-[250px] shrink-0 overflow-hidden rounded-xl border border-default bg-default text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-primary/45 hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-[300px]"
            @click="openShot(shot)"
          >
            <div
              class="aspect-[16/10] w-full overflow-hidden border-b border-default/60"
              :class="shot.bgClass || 'bg-elevated'"
            >
              <img
                :src="shot.src"
                :alt="`${shot.title} — ${shot.subtitle}`"
                loading="lazy"
                decoding="async"
                width="300"
                height="188"
                class="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                :class="shot.fit === 'contain' ? 'object-contain p-1.5' : 'object-cover object-top'"
              >
            </div>
            <div class="flex items-center justify-between gap-2 px-3 py-2">
              <div class="min-w-0">
                <p class="truncate text-xs font-semibold text-highlighted">
                  {{ shot.title }}
                </p>
                <p class="truncate text-[11px] text-muted">
                  {{ shot.subtitle }}
                </p>
              </div>
              <UIcon
                name="i-lucide-expand"
                class="size-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
              />
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Screenshot Lightbox Modal -->
    <UModal
      v-model:open="isModalOpen"
      :title="selectedShot ? `${selectedShot.title} — ${selectedShot.subtitle}` : 'Interface Preview'"
      :description="selectedShot?.tag || ''"
      :ui="{ content: 'sm:max-w-4xl' }"
    >
      <template #body>
        <div
          v-if="selectedShot"
          class="space-y-4"
        >
          <div
            class="overflow-hidden rounded-xl border border-default"
            :class="selectedShot.bgClass || 'bg-elevated'"
          >
            <img
              :src="selectedShot.src"
              :alt="`${selectedShot.title} — ${selectedShot.subtitle}`"
              decoding="async"
              class="max-h-[65vh] w-full object-contain"
            >
          </div>
          <div class="flex items-center justify-between gap-3">
            <span class="text-xs font-medium text-primary">
              {{ selectedShot.tag }}
            </span>
            <UButton
              to="/portfolio/projects"
              label="Explore All Case Studies"
              color="primary"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
              @click="isModalOpen = false"
            />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
@keyframes tj-marquee-left {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@keyframes tj-marquee-right {
  from {
    transform: translate3d(-50%, 0, 0);
  }
  to {
    transform: translate3d(0, 0, 0);
  }
}

.tj-drift-left {
  animation: tj-marquee-left 48s linear infinite;
}

.tj-drift-right {
  animation: tj-marquee-right 54s linear infinite;
}

.tj-strip-paused .tj-strip-lane,
.tj-strip-lane:hover,
.tj-strip-lane:focus-within {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .tj-drift-left,
  .tj-drift-right {
    animation: none;
  }
}
</style>

<script setup lang="ts">
import type { SiteFeatureItem } from '~/types/site'

defineProps<{
  label: string
  features: SiteFeatureItem[]
  variant?: 'pillars' | 'solutions'
}>()
</script>

<template>
  <Motion
    :initial="{ opacity: 0, y: 18, scale: 0.985 }"
    :while-in-view="{ opacity: 1, y: 0, scale: 1 }"
    :viewport="{ once: true, amount: 'some' }"
    :transition="{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }"
  >
    <UPageCard
      variant="subtle"
      class="rounded-2xl overflow-hidden border border-default"
    >
      <div class="relative p-5 sm:p-6">
        <div
          class="pointer-events-none absolute inset-0 opacity-[0.05]"
          aria-hidden="true"
        >
          <svg
            class="h-full w-full stroke-current"
            fill="none"
          >
            <defs>
              <pattern
                :id="`tj-sec-grid-${variant || 'pillars'}`"
                x="0"
                y="0"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M20 0H0V20"
                  stroke-width="1"
                />
              </pattern>
            </defs>
            <rect
              width="100%"
              height="100%"
              :fill="`url(#tj-sec-grid-${variant || 'pillars'})`"
            />
          </svg>
        </div>

        <div class="relative space-y-3">
          <div class="flex items-center justify-between text-xs text-muted pb-2 border-b border-default/60">
            <span class="font-medium text-highlighted">{{ label }}</span>
            <span class="inline-flex items-center gap-1.5">
              <span class="size-2 rounded-full bg-primary/80 animate-pulse" />
              Built For You
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Motion
              v-for="(item, idx) in features"
              :key="item.name || item.title || idx"
              :initial="{ opacity: 0, y: 10 }"
              :while-in-view="{ opacity: 1, y: 0 }"
              :viewport="{ once: true, amount: 'some' }"
              :transition="{ duration: 0.3, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }"
              class="group rounded-xl border border-default/70 bg-default/80 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xs"
            >
              <div class="flex items-start gap-3">
                <div
                  class="size-10 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                  :class="[
                    idx % 4 === 0 && 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
                    idx % 4 === 1 && 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
                    idx % 4 === 2 && 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
                    idx % 4 === 3 && 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-400'
                  ]"
                >
                  <UIcon
                    :name="item.icon"
                    class="size-4.5"
                  />
                </div>
                <div class="min-w-0 space-y-1">
                  <p class="text-sm font-semibold text-highlighted leading-snug">
                    {{ item.name || item.title }}
                  </p>
                  <p class="text-xs text-muted leading-relaxed line-clamp-2">
                    {{ item.description }}
                  </p>
                </div>
              </div>
            </Motion>
          </div>
        </div>
      </div>
    </UPageCard>
  </Motion>
</template>

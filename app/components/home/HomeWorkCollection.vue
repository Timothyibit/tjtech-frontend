<script setup lang="ts">
import { LayoutGroup } from 'motion-v'
import type { SiteHomeContent } from '~/types/site'

type FeaturedWorkItem = SiteHomeContent['featuredWork']['items'][number]
type ViewMode = 'card' | 'list' | 'pack'

const props = withDefaults(defineProps<{
  items: FeaturedWorkItem[]
  ctaLabel?: string
  ctaTo?: string
}>(), {
  ctaLabel: 'View Our Work',
  ctaTo: '/portfolio/projects'
})

const viewMode = ref<ViewMode>('card')
const packIndex = ref(0)
const isPackHovered = ref(false)
const previewItem = ref<FeaturedWorkItem | null>(null)
const isPreviewOpen = ref(false)

const modes: Array<{ id: ViewMode, label: string, icon: string }> = [
  { id: 'card', label: 'Cards', icon: 'i-lucide-layout-grid' },
  { id: 'list', label: 'List', icon: 'i-lucide-list' },
  { id: 'pack', label: 'Pack', icon: 'i-lucide-layers' }
]

const snappySpring = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 30,
  mass: 0.9
}

function getTag(item: FeaturedWorkItem): string {
  if (item.tag) return item.tag
  const parts = item.description.split('·')
  if (parts.length > 1) return parts[0]!.trim()
  return 'Client project'
}

function getDescription(item: FeaturedWorkItem): string {
  if (item.tag) return item.description
  const parts = item.description.split('·')
  if (parts.length > 1) return parts.slice(1).join('·').trim()
  return item.description
}

const promoToCleanUi: Record<string, { src: string, fit: 'cover' | 'contain' }> = {
  '/assets/aistudio/2_0d71905e.png': { src: '/assets/aistudio/home_b993fb65.png', fit: 'cover' },
  '/assets/aistudio/1_61592023.png': { src: '/assets/aistudio/home_b993fb65.png', fit: 'cover' },
  '/assets/aistudio/1_961bccc9.png': { src: '/assets/aistudio/bg3_0ed03a66.png', fit: 'cover' },
  '/assets/aistudio/2_21d6f95f.png': { src: '/assets/aistudio/bg3_0ed03a66.png', fit: 'cover' },
  '/assets/aistudio/3_3caac9b4.png': { src: '/assets/aistudio/tr_Home_Page_51287f3d.png', fit: 'cover' },
  '/assets/aistudio/3_d4ae025b.png': { src: '/assets/aistudio/tr_Home_Page_51287f3d.png', fit: 'cover' }
}

function getImage(item: FeaturedWorkItem): string {
  return promoToCleanUi[item.image]?.src || item.image
}

function getFit(item: FeaturedWorkItem): 'cover' | 'contain' {
  if (promoToCleanUi[item.image]) return promoToCleanUi[item.image]!.fit
  if (item.fit) return item.fit
  const src = getImage(item)
  if (src.includes('mdmi_devotional') || src.includes('game1_')) return 'contain'
  return 'cover'
}

function getBackdropClass(item: FeaturedWorkItem): string {
  const src = getImage(item)
  if (src.includes('mdmi_devotional')) {
    return 'bg-gradient-to-br from-[#081c18] via-[#0d2a24] to-[#0a161f]'
  }
  if (src.includes('game1_')) {
    return 'bg-[#262626]'
  }
  return 'bg-elevated'
}

function openPreview(item: FeaturedWorkItem) {
  previewItem.value = item
  isPreviewOpen.value = true
}

function cyclePack(step: number) {
  const count = props.items.length
  if (!count) return
  packIndex.value = (packIndex.value + step + count) % count
}

function getPackStyle(index: number) {
  const count = props.items.length
  const relative = (index - packIndex.value + count) % count
  const spread = isPackHovered.value ? 1.38 : 1
  const presets = [
    { x: 0, y: -4, rotate: 0, scale: 1, z: 40, opacity: 1 },
    { x: 46 * spread, y: 12, rotate: 6 * spread, scale: 0.94, z: 30, opacity: 0.96 },
    { x: -46 * spread, y: 18, rotate: -6 * spread, scale: 0.92, z: 20, opacity: 0.92 },
    { x: 84 * spread, y: 26, rotate: 11 * spread, scale: 0.86, z: 10, opacity: 0.82 }
  ]
  const p = presets[Math.min(relative, presets.length - 1)]!
  return {
    transform: `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.rotate}deg) scale(${p.scale})`,
    zIndex: p.z,
    opacity: p.opacity
  }
}

const activePackItem = computed(() => props.items[packIndex.value] || props.items[0] || null)
</script>

<template>
  <div class="space-y-8">
    <!-- Segmented View Switcher (List / Cards / Pack) -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <p class="text-xs font-medium uppercase tracking-wider text-muted">
        {{ items.length }} Featured Projects · Interactive Preview
      </p>

      <LayoutGroup id="tj-work-view-switcher">
        <div
          role="group"
          aria-label="Switch project display layout"
          class="relative inline-flex items-center rounded-xl border border-default bg-elevated/80 p-1 shadow-xs"
        >
          <button
            v-for="mode in modes"
            :key="mode.id"
            type="button"
            :aria-pressed="viewMode === mode.id"
            class="relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :class="viewMode === mode.id ? 'text-highlighted' : 'text-muted hover:text-highlighted'"
            @click="viewMode = mode.id"
          >
            <Motion
              v-if="viewMode === mode.id"
              layout-id="tj-work-view-pill"
              :transition="snappySpring"
              class="pointer-events-none absolute inset-0 -z-10 rounded-lg border border-default/70 bg-default shadow-xs"
            />
            <UIcon
              :name="mode.icon"
              class="size-3.5"
            />
            <span>{{ mode.label }}</span>
          </button>
        </div>
      </LayoutGroup>
    </div>

    <!-- Animated Layout Content -->
    <Transition
      mode="out-in"
      enter-active-class="transition-all duration-250 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1.5"
    >
      <!-- CARD VIEW -->
      <div
        v-if="viewMode === 'card'"
        key="card"
        class="grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        <Motion
          v-for="(project, index) in items"
          :key="project.title"
          :initial="{ opacity: 0, y: 16 }"
          :while-in-view="{ opacity: 1, y: 0 }"
          :viewport="{ once: true, amount: 'some' }"
          :transition="{ duration: 0.34, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }"
          class="group flex h-full flex-col overflow-hidden rounded-2xl border border-default bg-default transition-all duration-250 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
        >
          <!-- Clear, Unambiguous Product Screenshot -->
          <button
            type="button"
            class="relative block aspect-[16/10] w-full overflow-hidden border-b border-default/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            :class="getBackdropClass(project)"
            :aria-label="`Preview ${project.title} screenshot`"
            @click="openPreview(project)"
          >
            <img
              v-if="project.image"
              :src="getImage(project)"
              :alt="`${project.title} product interface screenshot`"
              loading="lazy"
              decoding="async"
              width="640"
              height="400"
              class="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              :class="getFit(project) === 'contain' ? 'object-contain p-2' : 'object-cover object-top'"
            >
            <div
              v-else
              class="flex h-full w-full items-center justify-center text-muted"
            >
              <UIcon
                name="i-lucide-image"
                class="size-8 opacity-50"
              />
            </div>

            <!-- Hover Expand Affordance -->
            <span
              class="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg border border-white/20 bg-neutral-950/70 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
            >
              <UIcon
                name="i-lucide-expand"
                class="size-3"
              />
              Preview
            </span>
          </button>

          <!-- Card Body -->
          <div class="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-medium text-primary">
                  {{ getTag(project) }}
                </span>
                <span class="font-mono text-[11px] text-muted">
                  {{ String(index + 1).padStart(2, '0') }}
                </span>
              </div>

              <h3 class="text-lg font-semibold tracking-tight text-highlighted">
                {{ project.title }}
              </h3>

              <p class="text-sm leading-relaxed text-muted">
                {{ getDescription(project) }}
              </p>
            </div>

            <div class="flex items-center justify-between gap-3 border-t border-default/60 pt-4">
              <NuxtLink
                :to="project.to"
                class="inline-flex items-center gap-1.5 text-sm font-medium text-highlighted transition-colors hover:text-primary"
              >
                <span>View Case Study</span>
                <UIcon
                  name="i-lucide-arrow-up-right"
                  class="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </NuxtLink>

              <UButton
                v-if="project.image"
                label="Enlarge"
                color="neutral"
                variant="ghost"
                size="xs"
                icon="i-lucide-maximize-2"
                @click="openPreview(project)"
              />
            </div>
          </div>
        </Motion>
      </div>

      <!-- LIST VIEW -->
      <div
        v-else-if="viewMode === 'list'"
        key="list"
        class="divide-y divide-default overflow-hidden rounded-2xl border border-default bg-default"
      >
        <div
          v-for="(project, index) in items"
          :key="project.title"
          class="group flex flex-col gap-4 p-4 transition-colors duration-200 hover:bg-elevated/50 sm:flex-row sm:items-center sm:p-5"
        >
          <button
            type="button"
            class="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-default/70 cursor-pointer sm:w-44"
            :class="getBackdropClass(project)"
            :aria-label="`Preview ${project.title}`"
            @click="openPreview(project)"
          >
            <img
              v-if="project.image"
              :src="getImage(project)"
              :alt="`${project.title} screenshot`"
              loading="lazy"
              decoding="async"
              width="352"
              height="220"
              class="h-full w-full transition-transform duration-300 group-hover:scale-105"
              :class="getFit(project) === 'contain' ? 'object-contain p-1.5' : 'object-cover object-top'"
            >
          </button>

          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-[11px] text-muted">
                {{ String(index + 1).padStart(2, '0') }}
              </span>
              <span class="text-xs font-medium text-primary">
                {{ getTag(project) }}
              </span>
            </div>
            <h3 class="text-base font-semibold text-highlighted sm:text-lg">
              {{ project.title }}
            </h3>
            <p class="line-clamp-2 text-sm text-muted">
              {{ getDescription(project) }}
            </p>
          </div>

          <div class="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
            <UButton
              :to="project.to"
              label="View Case Study"
              color="neutral"
              variant="outline"
              size="sm"
              trailing-icon="i-lucide-arrow-up-right"
            />
            <UButton
              v-if="project.image"
              label="Preview"
              color="neutral"
              variant="ghost"
              size="xs"
              icon="i-lucide-expand"
              @click="openPreview(project)"
            />
          </div>
        </div>
      </div>

      <!-- PACK VIEW (Fanned Stack Inspired by animated-collection.tsx) -->
      <div
        v-else
        key="pack"
        class="rounded-2xl border border-default bg-elevated/40 px-4 py-10 sm:px-8 sm:py-12"
      >
        <div class="mx-auto grid max-w-4xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <!-- Fanned Cards Stack -->
          <div
            class="relative mx-auto flex h-[240px] w-full max-w-[380px] items-center justify-center sm:h-[280px] lg:col-span-7"
            @mouseenter="isPackHovered = true"
            @mouseleave="isPackHovered = false"
          >
            <button
              v-for="(project, index) in items"
              :key="project.title"
              type="button"
              class="absolute inset-x-0 mx-auto aspect-[16/10] w-[86%] overflow-hidden rounded-2xl border border-default bg-default shadow-xl transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              :class="getBackdropClass(project)"
              :style="getPackStyle(index)"
              :aria-label="`Select ${project.title}`"
              @click="index === packIndex ? openPreview(project) : (packIndex = index)"
            >
              <img
                v-if="project.image"
                :src="getImage(project)"
                :alt="`${project.title} screenshot`"
                loading="lazy"
                decoding="async"
                width="640"
                height="400"
                class="h-full w-full"
                :class="getFit(project) === 'contain' ? 'object-contain p-2' : 'object-cover object-top'"
              >
              <span
                class="absolute bottom-2.5 left-2.5 rounded-md border border-white/15 bg-neutral-950/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm"
              >
                {{ project.title }}
              </span>
            </button>
          </div>

          <!-- Active Pack Card Info & Controls -->
          <div
            v-if="activePackItem"
            class="space-y-4 lg:col-span-5"
          >
            <div class="space-y-1.5">
              <p class="text-xs font-medium text-primary">
                {{ getTag(activePackItem) }} · {{ packIndex + 1 }} / {{ items.length }}
              </p>
              <h3 class="text-xl font-semibold tracking-tight text-highlighted sm:text-2xl">
                {{ activePackItem.title }}
              </h3>
              <p class="text-sm leading-relaxed text-muted">
                {{ getDescription(activePackItem) }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <UButton
                :to="activePackItem.to"
                label="View Case Study"
                color="primary"
                variant="solid"
                trailing-icon="i-lucide-arrow-up-right"
              />
              <UButton
                label="Preview Image"
                color="neutral"
                variant="outline"
                icon="i-lucide-expand"
                @click="openPreview(activePackItem)"
              />
            </div>

            <div class="flex items-center gap-2 border-t border-default/60 pt-4">
              <UButton
                color="neutral"
                variant="subtle"
                size="sm"
                icon="i-lucide-arrow-left"
                aria-label="Previous project"
                @click="cyclePack(-1)"
              />
              <UButton
                color="neutral"
                variant="subtle"
                size="sm"
                icon="i-lucide-arrow-right"
                aria-label="Next project"
                @click="cyclePack(1)"
              />
              <div class="ml-2 flex items-center gap-1.5">
                <button
                  v-for="(item, idx) in items"
                  :key="item.title"
                  type="button"
                  class="h-1.5 rounded-full transition-all duration-200 cursor-pointer"
                  :class="idx === packIndex ? 'w-6 bg-primary' : 'w-1.5 bg-default hover:bg-muted'"
                  :aria-label="`Jump to ${item.title}`"
                  @click="packIndex = idx"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Footer CTA -->
    <div class="flex justify-center pt-2">
      <UButton
        :to="ctaTo"
        :label="ctaLabel"
        color="neutral"
        variant="outline"
        size="lg"
        trailing-icon="i-lucide-arrow-right"
      />
    </div>

    <!-- Screenshot Preview Modal -->
    <UModal
      v-model:open="isPreviewOpen"
      :title="previewItem?.title || 'Project Preview'"
      :description="previewItem ? getTag(previewItem) : ''"
      :ui="{ content: 'sm:max-w-4xl' }"
    >
      <template #body>
        <div
          v-if="previewItem"
          class="space-y-4"
        >
          <div
            class="overflow-hidden rounded-xl border border-default"
            :class="getBackdropClass(previewItem)"
          >
            <img
              :src="getImage(previewItem)"
              :alt="`${previewItem.title} product screenshot`"
              decoding="async"
              class="max-h-[62vh] w-full object-contain"
            >
          </div>

          <div class="flex flex-wrap items-center justify-between gap-4">
            <p class="max-w-2xl text-sm leading-relaxed text-muted">
              {{ getDescription(previewItem) }}
            </p>
            <UButton
              :to="previewItem.to"
              label="View Case Study"
              color="primary"
              trailing-icon="i-lucide-arrow-up-right"
              @click="isPreviewOpen = false"
            />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

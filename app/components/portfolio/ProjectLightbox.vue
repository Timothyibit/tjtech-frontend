<script setup lang="ts">
export interface LightboxProject {
  title: string
  category?: string
  role?: string
  impact?: string
  url?: string
  screenshots: string[]
}

const props = defineProps<{
  open: boolean
  project: LightboxProject | null
  initialIndex?: number
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const currentIndex = ref(props.initialIndex ?? 0)
const zoomed = ref(false)

watch(
  () => [props.open, props.initialIndex, props.project],
  () => {
    if (props.open) {
      currentIndex.value = props.initialIndex ?? 0
      zoomed.value = false
    }
  }
)

const total = computed(() => props.project?.screenshots?.length || 0)
const activeSrc = computed(() => props.project?.screenshots?.[currentIndex.value] || '')

function close() {
  emit('update:open', false)
}

function prev() {
  if (total.value <= 1) return
  currentIndex.value = (currentIndex.value - 1 + total.value) % total.value
  zoomed.value = false
}

function next() {
  if (total.value <= 1) return
  currentIndex.value = (currentIndex.value + 1) % total.value
  zoomed.value = false
}

function onKeydown(e: KeyboardEvent) {
  if (!props.open) return
  if (e.key === 'Escape') close()
  if (e.key === 'ArrowLeft') prev()
  if (e.key === 'ArrowRight') next()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      leave-active-class="transition-opacity duration-150"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open && project"
        class="fixed inset-0 z-50 bg-neutral-950/92 backdrop-blur-md flex flex-col"
        role="dialog"
        aria-modal="true"
        :aria-label="project.title"
        @click.self="close"
      >
        <!-- Top Toolbar -->
        <div class="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-white/10 text-white">
          <div class="min-w-0">
            <p class="text-xs text-neutral-400 truncate">
              <span>{{ project.category || 'Selected Work' }}</span>
              <span
                v-if="project.role"
                aria-hidden="true"
              > · </span>
              <span v-if="project.role">{{ project.role }}</span>
            </p>
            <h3 class="text-sm sm:text-base font-semibold truncate">
              {{ project.title }}
            </h3>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span class="text-xs text-neutral-300 tabular-nums hidden sm:inline mr-2">
              {{ currentIndex + 1 }} / {{ total }}
            </span>
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              @click="zoomed = !zoomed"
            >
              {{ zoomed ? 'Fit Screen' : 'Zoom In' }}
            </button>
            <NuxtLink
              v-if="project.url"
              :to="project.url"
              :target="project.url.startsWith('http') ? '_blank' : undefined"
              class="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-white hover:opacity-90 transition-opacity inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Open Live</span>
              <UIcon
                name="i-lucide-arrow-up-right"
                class="size-3.5"
              />
            </NuxtLink>
            <button
              type="button"
              aria-label="Close gallery"
              class="size-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              @click="close"
            >
              <UIcon
                name="i-lucide-x"
                class="size-5"
              />
            </button>
          </div>
        </div>

        <!-- Main Image Stage -->
        <div
          class="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-8 overflow-auto"
          @click.self="close"
        >
          <button
            v-if="total > 1"
            type="button"
            aria-label="Previous screenshot"
            class="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 size-10 sm:size-11 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            @click.stop="prev"
          >
            <UIcon
              name="i-lucide-chevron-left"
              class="size-5"
            />
          </button>

          <img
            :src="activeSrc"
            :alt="`${project.title} screenshot ${currentIndex + 1}`"
            class="rounded-xl shadow-2xl border border-white/10 transition-transform duration-200 select-none"
            :class="zoomed ? 'max-w-none w-auto max-h-[140vh] scale-110 cursor-zoom-out' : 'max-h-[72vh] max-w-full object-contain cursor-zoom-in'"
            @click="zoomed = !zoomed"
          >

          <button
            v-if="total > 1"
            type="button"
            aria-label="Next screenshot"
            class="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 size-10 sm:size-11 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            @click.stop="next"
          >
            <UIcon
              name="i-lucide-chevron-right"
              class="size-5"
            />
          </button>
        </div>

        <!-- Thumbnails & Impact Footer -->
        <div class="border-t border-white/10 px-4 sm:px-6 py-3 bg-black/40">
          <p
            v-if="project.impact"
            class="text-xs text-neutral-300 text-center mb-2.5 max-w-3xl mx-auto"
          >
            {{ project.impact }}
          </p>
          <div
            v-if="total > 1"
            class="flex items-center justify-center gap-2 overflow-x-auto pb-1"
          >
            <button
              v-for="(shot, idx) in project.screenshots"
              :key="shot"
              type="button"
              class="shrink-0 w-16 h-11 rounded-md overflow-hidden border-2 transition-all cursor-pointer"
              :class="idx === currentIndex ? 'border-primary opacity-100' : 'border-transparent opacity-55 hover:opacity-90'"
              @click="currentIndex = idx; zoomed = false"
            >
              <img
                :src="shot"
                :alt="`Thumbnail ${idx + 1}`"
                class="w-full h-full object-cover"
              >
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

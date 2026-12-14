<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { resolveAvatarUrl } from '../utils/resolveAvatarUrl'

const props = withDefaults(defineProps<{
  src?: string | null
  fallbackSrc?: string | null
  name?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  class?: string
}>(), {
  src: null,
  fallbackSrc: null,
  name: 'User',
  size: 'md',
  class: ''
})

const config = useRuntimeConfig()

const triedFallback = ref(false)
const imageFailed = ref(false)

const primarySrc = computed(() => resolveAvatarUrl(props.src, config.public.apiBaseUrl))

const effectiveFallback = computed(() => {
  if (props.fallbackSrc) {
    return resolveAvatarUrl(props.fallbackSrc, config.public.apiBaseUrl)
  }
  return null
})

const activeSrc = computed(() => {
  if (imageFailed.value) return null
  if (!triedFallback.value && primarySrc.value) return primarySrc.value
  return effectiveFallback.value
})

watch(() => [props.src, props.fallbackSrc], () => {
  triedFallback.value = false
  imageFailed.value = false
})

function handleImageError() {
  if (!triedFallback.value && effectiveFallback.value && effectiveFallback.value !== primarySrc.value) {
    triedFallback.value = true
    return
  }
  imageFailed.value = true
}

const bgColors = [
  'from-blue-600 to-indigo-600 text-white',
  'from-violet-600 to-purple-600 text-white',
  'from-emerald-600 to-teal-600 text-white',
  'from-amber-500 to-orange-600 text-white',
  'from-rose-500 to-pink-600 text-white',
  'from-cyan-500 to-blue-600 text-white'
]

const initials = computed(() => {
  const str = (props.name || 'User').trim()
  if (!str) return 'U'

  const digitsMatch = str.match(/\d+/)
  if (/^\d/.test(str) && digitsMatch) {
    return digitsMatch[0].slice(0, 2)
  }

  const parts = str.split(/[\s_-]+/).filter(Boolean)
  if (parts.length > 1) {
    return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase() || 'U'
  }
  return str.slice(0, 2).toUpperCase()
})

const colorClass = computed(() => {
  const str = props.name || 'User'
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % bgColors.length
  return bgColors[index]
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'xs': return 'w-5 h-5 text-[10px]'
    case 'sm': return 'w-7 h-7 text-xs'
    case 'md': return 'w-9 h-9 text-sm font-semibold'
    case 'lg': return 'w-12 h-12 text-base font-bold'
    case 'xl': return 'w-16 h-16 text-xl font-bold'
    case '2xl': return 'w-24 h-24 text-3xl font-extrabold'
    default: return 'w-9 h-9 text-sm font-semibold'
  }
})
</script>

<template>
  <div
    class="relative inline-flex items-center justify-center shrink-0 rounded-full select-none overflow-hidden shadow-xs ring-1 ring-black/5 dark:ring-white/10"
    :class="[sizeClasses, props.class]"
  >
    <img
      v-if="activeSrc"
      :src="activeSrc"
      :alt="name || 'User Avatar'"
      class="w-full h-full object-cover"
      loading="lazy"
      @error="handleImageError"
    >

    <div
      v-else
      class="w-full h-full flex items-center justify-center bg-gradient-to-tr tracking-wider"
      :class="colorClass"
    >
      {{ initials }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  src?: string | null
  name?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  class?: string
}>(), {
  src: null,
  name: 'User',
  size: 'md',
  class: ''
})

// Palette for generating vibrant distinct background colors based on user name
const bgColors = [
  'from-blue-600 to-indigo-600 text-white',
  'from-violet-600 to-purple-600 text-white',
  'from-emerald-600 to-teal-600 text-white',
  'from-amber-500 to-orange-600 text-white',
  'from-rose-500 to-pink-600 text-white',
  'from-cyan-500 to-blue-600 text-white'
]

// Extracts clean 1-2 character initials or digits
const initials = computed(() => {
  const str = (props.name || 'User').trim()
  if (!str) return 'U'

  // If starts with digits or numbers
  const digitsMatch = str.match(/\d+/)
  if (/^\d/.test(str) && digitsMatch) {
    return digitsMatch[0].slice(0, 2)
  }

  const parts = str.split(/[\s_-]+/).filter(Boolean)
  if (parts.length > 1) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return str.slice(0, 2).toUpperCase()
})

// Hash user name to pick a stable deterministic fancy color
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
    <!-- Actual uploaded or OAuth image (Google, GitHub, uploaded avatar) -->
    <img
      v-if="src"
      :src="src"
      :alt="name || 'User Avatar'"
      class="w-full h-full object-cover"
      loading="lazy"
      @error="(e: any) => (e.target.style.display = 'none')"
    />

    <!-- Fancy Deterministic Gradient Avatar with Initials/Digits fallback -->
    <div
      v-else
      class="w-full h-full flex items-center justify-center bg-gradient-to-tr tracking-wider"
      :class="colorClass"
    >
      {{ initials }}
    </div>
  </div>
</template>

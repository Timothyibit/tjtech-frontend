<script setup lang="ts">
defineProps<{
  image: {
    src: string
    alt: string
  }
  index: number
}>()
</script>

<template>
  <div
    class="bg-white dark:bg-neutral-900 p-2.5 pb-3 rounded-xl border border-default shadow-md transition-transform duration-200 ease-out hover:scale-105 hover:rotate-0 hover:z-10"
    :class="index % 2 === 0 ? '-rotate-2' : 'rotate-2'"
  >
    <img
      :src="image.src"
      :alt="image.alt"
      class="w-36 h-36 sm:w-44 sm:h-44 rounded-lg object-cover"
      :class="image.src.includes('timothy_photo') ? 'object-[50%_15%]' : 'object-center'"
    >
    <span class="block w-36 sm:w-44 text-xs text-highlighted font-medium text-center mt-2 truncate">
      {{ image.alt }}
    </span>
  </div>
</template>

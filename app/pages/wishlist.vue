<script setup lang="ts">
onMounted(() => {
  navigateTo('/dashboard/favorites', { replace: true })
})
</script>

<template>
  <div class="min-h-[50vh] flex items-center justify-center text-sm text-gray-500">
    Redirecting to Saved Favorites in your Customer Dashboard...
  </div>
</template>

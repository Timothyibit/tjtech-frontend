<script setup lang="ts">
const { toggle: toggleSidebar } = useAdminSidebar();
</script>

<template>
  <UButton
    color="neutral"
    variant="ghost"
    icon="i-lucide-menu"
    square
    aria-label="Open sidebar"
    class="lg:hidden"
    @click="toggleSidebar"
  />
</template>

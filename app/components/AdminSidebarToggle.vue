<script setup lang="ts">
const adminSidebar = useAdminSidebar();

const handleClick = (e: MouseEvent) => {
  e.stopPropagation();
  adminSidebar.toggle();
};
</script>

<template>
  <button
    type="button"
    aria-label="Open sidebar"
    class="rounded-md font-medium inline-flex items-center justify-center transition-colors text-sm text-default hover:bg-elevated active:bg-elevated p-2 lg:hidden cursor-pointer"
    @click="handleClick"
  >
    <UIcon name="i-lucide-menu" class="w-5 h-5 shrink-0" />
  </button>
</template>

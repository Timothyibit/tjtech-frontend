<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

defineProps<{
  links: NavigationMenuItem[]
}>()
</script>

<template>
  <div class="fixed top-2 sm:top-4 inset-x-0 flex justify-center px-3 z-30 pointer-events-none">
    <div class="pointer-events-auto max-w-full overflow-x-auto rounded-full bg-default/85 backdrop-blur-md border border-default shadow-lg shadow-neutral-950/5 px-2 sm:px-3">
      <UNavigationMenu
        :items="links"
        variant="link"
        color="neutral"
        :ui="{
          list: 'flex items-center gap-0.5 sm:gap-1 whitespace-nowrap',
          link: 'px-2 sm:px-2.5 py-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0',
          linkLeadingIcon: 'hidden sm:inline-flex size-3.5'
        }"
      >
        <template #list-trailing>
          <div class="pl-1 border-l border-default/70 flex items-center shrink-0">
            <ColorModeButton />
          </div>
        </template>
      </UNavigationMenu>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const { footer } = useAppConfig()
const { portfolio } = usePortfolioData()

const credits = computed(() => {
  const custom = portfolio.value.footerLinks?.credits?.trim()
  if (custom) {
    return `${custom} · © ${new Date().getFullYear()}`
  }
  return footer.credits
})

const links = computed(() => {
  const list = portfolio.value.footerLinks?.links
  if (Array.isArray(list) && list.length > 0) {
    return list.map(link => ({
      'icon': link.icon || 'i-lucide-link',
      'to': link.to,
      'target': link.target || undefined,
      'aria-label': link.ariaLabel || link.label || link.to
    }))
  }
  return footer?.links || []
})
</script>

<template>
  <UFooter
    class="z-10 bg-default border-t border-default/60"
    :ui="{ left: 'text-muted text-xs' }"
  >
    <template #left>
      {{ credits }}
    </template>

    <template #right>
      <template v-if="links.length">
        <UButton
          v-for="(link, index) of links"
          :key="`${link.to}-${index}`"
          v-bind="{ size: 'xs', color: 'neutral', variant: 'ghost', ...link }"
        />
      </template>
    </template>
  </UFooter>
</template>

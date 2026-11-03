<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { ref, computed } from 'vue'

defineProps<{
  collapsed?: boolean
}>()

const router = useRouter()

const teams = ref([{
  label: 'T-J Tech Admin',
  avatar: {
    src: '/assets/aistudio/T-J_Technologies_Logo__Silver_-removebg-preview_3d9d91d1.png',
    alt: 'T-J Tech Admin'
  }
}, {
  label: 'Main Storefront',
  avatar: {
    src: '/assets/aistudio/T-J_Technologies_Logo__Silver_-removebg-preview_3d9d91d1.png',
    alt: 'Storefront'
  }
}])

const selectedTeam = ref(teams.value[0])

const items = computed<DropdownMenuItem[][]>(() => {
  return [
    [
      {
        label: 'T-J Tech Admin Panel',
        avatar: teams.value[0].avatar,
        onSelect() {
          selectedTeam.value = teams.value[0]
          router.push('/admin')
        }
      },
      {
        label: 'Customer Dashboard',
        icon: 'i-lucide-layout-dashboard',
        onSelect() {
          router.push('/dashboard')
        }
      },
      {
        label: 'Home Storefront',
        icon: 'i-lucide-house',
        onSelect() {
          router.push('/')
        }
      }
    ]
  ]
})
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'center', collisionPadding: 12 }"
    :ui="{ content: collapsed ? 'w-48' : 'w-(--reka-dropdown-menu-trigger-width)' }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      block
      :square="collapsed"
      class="responsive-team-btn data-[state=open]:bg-elevated flex items-center gap-2 cursor-pointer"
      :class="[!collapsed && 'py-2 px-2.5']"
      :ui="{
        trailingIcon: 'text-dimmed'
      }"
    >
      <img
        src="/assets/aistudio/T-J_Technologies_Logo__Silver_-removebg-preview_3d9d91d1.png"
        alt="T-J Tech Logo"
        class="h-6 w-auto object-contain shrink-0"
      />
      <div v-if="!collapsed" class="flex flex-col text-left leading-tight truncate flex-1">
        <span class="font-bold text-sm tracking-tight text-gray-900 dark:text-white truncate">
          T-J Tech
        </span>
        <span class="text-[9px] font-semibold tracking-wider text-primary uppercase truncate">
          Admin Control
        </span>
      </div>
      <UIcon
        v-if="!collapsed"
        name="i-lucide-chevrons-up-down"
        class="size-4 shrink-0 text-muted"
      />
    </UButton>
  </UDropdownMenu>
</template>

<style scoped>
@media (max-width: 1023px) {
  .responsive-team-btn :deep(.truncate),
  .responsive-team-btn :deep([class*="i-lucide-chevrons-up-down"]) {
    display: none !important;
  }
  .responsive-team-btn {
    width: auto !important;
    padding-left: 0.25rem !important;
    padding-right: 0.25rem !important;
  }
}
</style>
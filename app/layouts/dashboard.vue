<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const open = ref(false)
const { isAdmin } = useUserSession()

// Convert links to a computed array so it reacts dynamically when the user logs in
const links = computed<NavigationMenuItem[][]>(() => [
  [
    // Inject admin return shortcut if applicable
    ...(isAdmin.value ? [{
      label: 'Switch to Admin Panel',
      icon: 'i-lucide-shield-alert',
      to: '/admin',
      badge: 'Admin',
      onSelect: () => { open.value = false }
    }] : []),
    {
      label: 'Overview',
      icon: 'i-lucide-layout-dashboard',
      to: '/dashboard',
      onSelect: () => { open.value = false }
    },
    {
      label: 'My Orders & Downloads',
      icon: 'i-lucide-download',
      to: '/dashboard/orders',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Settings',
      to: '/dashboard/settings',
      icon: 'i-lucide-settings',
      defaultOpen: true,
      type: 'trigger',
      children: [
        {
          label: 'Profile',
          to: '/dashboard/settings',
          exact: true,
          onSelect: () => { open.value = false }
        },
        {
          label: 'Security',
          to: '/dashboard/settings/security',
          onSelect: () => { open.value = false }
        }
      ]
    }
  ],
  [
    {
      label: 'Storefront',
      icon: 'i-lucide-shopping-bag',
      to: '/products'
    },
    {
      label: 'Help & Support',
      icon: 'i-lucide-life-buoy',
      to: 'mailto:support@tjtech.com'
    }
  ]
])
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="customer-sidebar"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <NuxtLink to="/" class="flex items-center gap-3 px-2 py-1 focus:outline-none">
          <UIcon name="i-lucide-cpu" class="w-6 h-6 text-primary shrink-0" />
          <span v-if="!collapsed" class="font-bold text-gray-900 dark:text-white truncate">
            TJ Tech
          </span>
        </NuxtLink>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[0]"
          orientation="vertical"
          tooltip
          popover
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <ClientOnly>
          <UserMenu :collapsed="collapsed" />
          <template #fallback>
            <div class="flex items-center gap-2 p-1.5 w-full">
              <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse shrink-0" />
              <div v-if="!collapsed" class="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
            </div>
          </template>
        </ClientOnly>
      </template>
    </UDashboardSidebar>

    <slot />

  </UDashboardGroup>
</template>
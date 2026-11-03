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
    // Inject prominent admin return shortcut if user has administrator privileges
    ...(isAdmin.value ? [{
      label: 'Admin Control Panel',
      icon: 'i-lucide-shield-alert',
      to: '/admin',
      badge: 'Admin',
      class: 'text-primary font-semibold',
      onSelect: () => { open.value = false }
    }] : []),
    {
      label: 'Home Storefront',
      icon: 'i-lucide-house',
      to: '/',
      onSelect: () => { open.value = false }
    },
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
      label: 'Browse Products',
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
        <NuxtLink
          to="/"
          class="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-elevated transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          title="Return to Home Storefront"
        >
          <img
            src="/assets/aistudio/T-J_Technologies_Logo__Silver_-removebg-preview_3d9d91d1.png"
            alt="T-J Tech Logo"
            class="h-7 w-auto object-contain shrink-0 group-hover:scale-105 transition-transform"
          />
          <div v-if="!collapsed" class="flex flex-col justify-center leading-tight">
            <span class="font-bold text-sm tracking-tight text-gray-900 dark:text-white group-hover:text-primary transition-colors">
              T-J Tech
            </span>
            <span class="text-[9px] font-semibold tracking-wider text-muted uppercase">
              ← Back to Home
            </span>
          </div>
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
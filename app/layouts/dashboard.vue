<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const open = ref(false)
const { loggedIn, hasPendingTwoFactor, isAdmin, authStatus, fetchUser, getStoredToken } = useUserSession()

onMounted(async () => {
  if (!getStoredToken()) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }

  await fetchUser()

  if (authStatus.value === 'backend_unavailable') {
    await navigateTo(`/login?error=backend_unavailable&redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }

  if (hasPendingTwoFactor.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }

  if (!loggedIn.value) {
    await navigateTo(`/login?error=session_expired&redirect=${encodeURIComponent(route.fullPath)}`)
  }
})

// Convert links to a computed array so it reacts dynamically to verified user state
const links = computed<NavigationMenuItem[][]>(() => [
  [
    ...(isAdmin.value
      ? [{
          label: 'Admin Control Panel',
          icon: 'i-lucide-shield-alert',
          to: '/admin',
          badge: 'Admin',
          class: 'text-primary font-semibold',
          onSelect: () => { open.value = false }
        }]
      : []),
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
      label: 'Saved Favorites',
      icon: 'i-lucide-heart',
      to: '/dashboard/favorites',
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
      to: '/products',
      onSelect: async () => {
        open.value = false
        await navigateTo('/products')
      }
    },
    {
      label: 'Help & Support',
      icon: 'i-lucide-headphones',
      to: '/chat',
      onSelect: async () => {
        open.value = false
        await navigateTo('/chat')
      }
    }
  ]
])
</script>

<template>
  <ClientOnly>
    <UDashboardGroup
      v-if="loggedIn"
      unit="rem"
    >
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
              alt="T-J Technologies Logo"
              class="h-7 w-auto object-contain shrink-0 group-hover:scale-105 transition-transform"
            >
            <div
              v-if="!collapsed"
              class="flex flex-col justify-center leading-tight"
            >
              <span class="font-bold text-sm tracking-tight text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                T-J Technologies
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
          <UserMenu :collapsed="collapsed" />
        </template>
      </UDashboardSidebar>

      <slot />
    </UDashboardGroup>

    <div
      v-else
      class="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 gap-3 px-4"
    >
      <UIcon
        name="i-lucide-loader-circle"
        class="size-8 text-primary animate-spin"
      />
      <p class="text-sm text-muted">
        Verifying your session...
      </p>
    </div>

    <template #fallback>
      <div class="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 gap-3 px-4">
        <UIcon
          name="i-lucide-loader-circle"
          class="size-8 text-primary animate-spin"
        />
        <p class="text-sm text-muted">
          Verifying your session...
        </p>
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const toast = useToast()
const open = ref(false)
const { loggedIn, hasPendingTwoFactor, isAdmin, authStatus, fetchUser, getStoredToken } = useUserSession()

const isAuthorized = computed(() => loggedIn.value && isAdmin.value)

const links = [
  [
    {
      label: 'Home',
      icon: 'i-lucide-house',
      to: '/admin',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Support Inbox',
      icon: 'i-lucide-inbox',
      to: '/admin/inbox',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Project Enquiries',
      icon: 'i-lucide-briefcase',
      to: '/admin/enquiries',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Subscribers',
      icon: 'i-lucide-mail',
      to: '/admin/subscribers',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Customers',
      icon: 'i-lucide-users',
      to: '/admin/customers',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Articles',
      icon: 'i-lucide-book-open',
      to: '/admin/articles',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Portfolio',
      icon: 'i-lucide-briefcase',
      to: '/admin/portfolio',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Site Content',
      icon: 'i-lucide-globe',
      to: '/admin/site',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Orders',
      icon: 'i-lucide-store',
      to: '/admin/orders',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Products',
      icon: 'i-lucide-package',
      to: '/admin/products',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Product Reviews',
      icon: 'i-lucide-star',
      to: '/admin/reviews',
      onSelect: () => { open.value = false }
    },
    {
      label: 'FAQs',
      icon: 'i-lucide-help-circle',
      to: '/admin/faqs',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Settings',
      to: '/admin/settings',
      icon: 'i-lucide-settings',
      defaultOpen: true,
      type: 'trigger',
      children: [
        {
          label: 'General',
          to: '/admin/settings',
          exact: true,
          onSelect: () => { open.value = false }
        },
        {
          label: 'Members',
          to: '/admin/settings/members',
          onSelect: () => { open.value = false }
        },
        {
          label: 'Notifications',
          to: '/admin/settings/notifications',
          onSelect: () => { open.value = false }
        },
        {
          label: 'Security',
          to: '/admin/settings/security',
          onSelect: () => { open.value = false }
        }
      ]
    }
  ],
  [
    {
      label: 'Customer Dashboard',
      icon: 'i-lucide-layout-dashboard',
      to: '/dashboard',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Home Storefront',
      icon: 'i-lucide-house',
      to: '/',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Platform Docs',
      icon: 'i-lucide-book',
      to: '/docs',
      onSelect: () => { open.value = false }
    },
    {
      label: 'Live Support Portal',
      icon: 'i-lucide-headphones',
      to: '/chat',
      onSelect: () => { open.value = false }
    }
  ]
] satisfies NavigationMenuItem[][]

const groups = computed(() => [
  {
    id: 'links',
    label: 'Navigation',
    items: links.flat()
  }
])

onMounted(async () => {
  // Enforce fail-closed verification on direct/hard page reload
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
    return
  }

  if (!isAdmin.value) {
    await navigateTo('/dashboard')
    return
  }

  const cookie = useCookie('cookie-consent')
  if (cookie.value) return

  const consentToast = toast.add({
    title: 'We use cookies to improve your experience.',
    duration: 0,
    close: false,
    actions: [
      {
        label: 'Accept',
        color: 'neutral',
        variant: 'outline',
        onClick: () => {
          cookie.value = 'accepted'
          toast.remove(consentToast.id)
        }
      },
      {
        label: 'Opt out',
        color: 'neutral',
        variant: 'ghost',
        onClick: () => {
          cookie.value = 'opted-out'
          toast.remove(consentToast.id)
        }
      }
    ]
  })
})
</script>

<template>
  <ClientOnly>
    <UDashboardGroup
      v-if="isAuthorized"
      unit="rem"
    >
      <UDashboardSidebar
        id="default"
        v-model:open="open"
        collapsible
        resizable
        class="bg-elevated/25"
        :ui="{ footer: 'lg:border-t lg:border-default' }"
      >
        <template #header="{ collapsed }">
          <TeamsMenu :collapsed="collapsed" />
        </template>

        <template #default="{ collapsed }">
          <UDashboardSearchButton
            :collapsed="collapsed"
            class="bg-transparent ring-default"
          />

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

      <UDashboardSearch :groups="groups" />

      <slot />

      <NotificationsSlideover />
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
        Verifying administrator session...
      </p>
    </div>

    <template #fallback>
      <div class="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 gap-3 px-4">
        <UIcon
          name="i-lucide-loader-circle"
          class="size-8 text-primary animate-spin"
        />
        <p class="text-sm text-muted">
          Verifying administrator session...
        </p>
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const { loggedIn, isAdmin } = useUserSession()

const items = computed(() => [
  {
    label: 'Products',
    to: '/products'
  },
  {
    label: 'Support',
    to: '/chat'
  },
  {
    label: 'Pricing',
    to: '/pricing'
  },
  {
    label: 'Docs',
    to: '/docs',
    active: route.path.startsWith('/docs')
  },
  {
    label: 'Blog',
    to: '/blog'
  },
  {
    label: 'Changelog',
    to: '/changelog'
  }
])
</script>

<template>
  <UHeader>
    <template #left>
      <NuxtLink
        to="/"
        class="focus:outline-none"
      >
        <AppLogo class="w-auto h-6 shrink-0" />
      </NuxtLink>
    </template>

    <UNavigationMenu
      :items="items"
      variant="link"
    />

    <template #right>
      <UColorModeButton class="shrink-0" />

      <ClientOnly>
        <div class="flex items-center gap-2">
          <!-- Guest State: Clean Sign In / Sign Up -->
          <template v-if="!loggedIn">
            <UButton
              label="Sign in"
              color="neutral"
              variant="ghost"
              to="/login"
              class="shrink-0 text-sm"
            />
            <UButton
              label="Get Started"
              color="primary"
              to="/signup"
              class="hidden sm:inline-flex shrink-0 text-sm"
            />
          </template>

          <!-- Authenticated State: Unified Profile Dropdown (Contains Dashboard, Admin, Profile & Logout) -->
          <template v-else>
            <!-- Direct shortcut to dashboard on desktop -->
            <UButton
              v-if="!isAdmin"
              label="Dashboard"
              icon="i-lucide-layout-dashboard"
              color="neutral"
              variant="outline"
              size="sm"
              to="/dashboard"
              class="hidden sm:inline-flex shrink-0"
            />

            <!-- Direct shortcut to admin for administrators -->
            <UButton
              v-else
              label="Admin Panel"
              icon="i-lucide-shield-alert"
              color="primary"
              variant="subtle"
              size="sm"
              to="/admin"
              class="hidden sm:inline-flex shrink-0"
            />

            <!-- Single Consolidated User Menu -->
            <UserMenu class="w-auto shrink-0" />
          </template>
        </div>

        <template #fallback>
          <div class="flex items-center gap-2">
            <UButton
              label="Sign in"
              color="neutral"
              variant="ghost"
              to="/login"
              class="shrink-0 text-sm"
            />
            <UButton
              label="Get Started"
              color="primary"
              to="/signup"
              class="hidden sm:inline-flex shrink-0 text-sm"
            />
          </div>
        </template>
      </ClientOnly>
    </template>

    <!-- Mobile Hamburger Drawer -->
    <template #body>
      <UNavigationMenu
        :items="items"
        orientation="vertical"
        class="-mx-2.5"
      />

      <USeparator class="my-5" />

      <ClientOnly>
        <div class="flex flex-col gap-2.5">
          <!-- Mobile Drawer: Guest State -->
          <template v-if="!loggedIn">
            <UButton
              label="Sign in"
              color="neutral"
              variant="outline"
              to="/login"
              block
            />
            <UButton
              label="Get Started"
              color="primary"
              to="/signup"
              block
            />
          </template>

          <!-- Mobile Drawer: Authenticated State -->
          <template v-else>
            <UButton
              v-if="isAdmin"
              label="Admin Panel"
              icon="i-lucide-shield-alert"
              color="primary"
              variant="subtle"
              to="/admin"
              block
            />
            <UButton
              label="Dashboard"
              icon="i-lucide-layout-dashboard"
              color="neutral"
              variant="outline"
              to="/dashboard"
              block
            />
            <UButton
              label="My Orders"
              icon="i-lucide-shopping-bag"
              color="neutral"
              variant="ghost"
              to="/dashboard/orders"
              block
            />
            <UButton
              label="Settings & Profile"
              icon="i-lucide-settings"
              color="neutral"
              variant="ghost"
              to="/dashboard/settings"
              block
            />
          </template>
        </div>

        <template #fallback>
          <div class="flex flex-col gap-2.5">
            <UButton
              label="Sign in"
              color="neutral"
              variant="outline"
              to="/login"
              block
            />
            <UButton
              label="Get Started"
              color="primary"
              to="/signup"
              block
            />
          </div>
        </template>
      </ClientOnly>
    </template>
  </UHeader>
</template>

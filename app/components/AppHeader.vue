<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const { user, loggedIn, isAdmin } = useUserSession()

const items = computed(() => [{
  label: 'Products',
  to: '/products'
}, {
  label: 'AI Chat',
  to: '/chat'
}, {
  label: 'Docs',
  to: '/docs',
  active: route.path.startsWith('/docs')
}, {
  label: 'Pricing',
  to: '/pricing'
}, {
  label: 'Portfolio',
  to: '/portfolio'
}, {
  label: 'Blog',
  to: '/blog'
}, {
  label: 'Changelog',
  to: '/changelog'
}])
</script>

<template>
  <UHeader>
    <template #left>
      <NuxtLink to="/">
        <AppLogo class="w-auto h-6 shrink-0" />
      </NuxtLink>
      <!-- Preserved Template Switcher Menu -->
      <TemplateMenu class="hidden lg:inline-flex" />
    </template>

    <UNavigationMenu
      :items="items"
      variant="link"
    />

    <template #right>
      <UColorModeButton class="shrink-0" />

      <ClientOnly>
        <div class="flex items-center gap-1.5 sm:gap-2">
          <!-- Render Auth Buttons for Guest Users -->
          <template v-if="!loggedIn">
            <UButton
              icon="i-lucide-log-in"
              color="neutral"
              variant="ghost"
              to="/login"
              class="lg:hidden shrink-0"
              aria-label="Sign in"
            />
            <UButton
              label="Sign in"
              color="neutral"
              variant="outline"
              to="/login"
              class="hidden lg:inline-flex shrink-0"
            />
            <UButton
              label="Sign up"
              color="neutral"
              trailing-icon="i-lucide-arrow-right"
              class="hidden lg:inline-flex shrink-0"
              to="/signup"
            />
          </template>

          <!-- Render Account Navigation for Authenticated Users -->
          <template v-else>
            <UButton
              v-if="isAdmin"
              label="Admin"
              icon="i-lucide-shield-alert"
              color="primary"
              variant="subtle"
              size="sm"
              to="/admin"
              class="hidden lg:inline-flex shrink-0"
            />

            <!-- Desktop-only full Dashboard button -->
            <UButton
              label="Dashboard"
              icon="i-lucide-layout-dashboard"
              color="neutral"
              variant="outline"
              size="sm"
              to="/dashboard"
              class="hidden lg:inline-flex shrink-0"
            />

            <!-- Mobile & Tablet Icon-only Dashboard button -->
            <UButton
              icon="i-lucide-layout-dashboard"
              color="neutral"
              variant="ghost"
              to="/dashboard"
              class="lg:hidden shrink-0"
              aria-label="Dashboard"
            />

            <!-- Auto-width on mobile/tablet, fixed width only on desktop -->
            <UserMenu class="w-auto lg:w-44 shrink-0" />
          </template>
        </div>

        <template #fallback>
          <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse shrink-0" />
        </template>
      </ClientOnly>
    </template>

    <template #body>
      <UNavigationMenu
        :items="items"
        orientation="vertical"
        class="-mx-2.5"
      />

      <USeparator class="my-6" />

      <ClientOnly>
        <div class="flex flex-col gap-3">
          <!-- Mobile Drawer: Guest State -->
          <template v-if="!loggedIn">
            <UButton
              label="Sign in"
              color="neutral"
              variant="subtle"
              to="/login"
              block
            />
            <UButton
              label="Sign up"
              color="neutral"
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
              label="Go to Dashboard"
              icon="i-lucide-layout-dashboard"
              color="neutral"
              variant="outline"
              to="/dashboard"
              block
            />
          </template>
        </div>

        <template #fallback>
          <div class="flex flex-col gap-3">
            <div class="h-8 w-full bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
            <div class="h-8 w-full bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
          </div>
        </template>
      </ClientOnly>
    </template>
  </UHeader>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const { loggedIn, isAdmin } = useUserSession()
const { cartCount, toggleCart } = useCart()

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
      <ClientOnly>
        <UTooltip :text="cartCount > 0 ? `Shopping Cart (${cartCount} items)` : 'Shopping Cart'">
          <UButton
            color="neutral"
            variant="ghost"
            square
            class="relative shrink-0"
            aria-label="Open Shopping Cart"
            @click="toggleCart"
          >
            <UIcon name="i-lucide-shopping-bag" class="size-5" />
            <span
              v-if="cartCount > 0"
              class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center leading-none"
            >
              {{ cartCount > 99 ? '99+' : cartCount }}
            </span>
          </UButton>
        </UTooltip>

        <template #fallback>
          <UButton
            color="neutral"
            variant="ghost"
            square
            aria-label="Open Shopping Cart"
            icon="i-lucide-shopping-bag"
          />
        </template>
      </ClientOnly>

      <UColorModeButton class="shrink-0" />

      <ClientOnly>
        <div class="flex items-center gap-2">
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

          <template v-else>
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
          <UButton
            :label="`Shopping Cart (${cartCount})`"
            icon="i-lucide-shopping-bag"
            color="primary"
            variant="soft"
            block
            @click="toggleCart"
          />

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
              label="Saved Favorites"
              icon="i-lucide-heart"
              color="neutral"
              variant="ghost"
              to="/dashboard/favorites"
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

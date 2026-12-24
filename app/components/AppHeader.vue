<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})
const { loggedIn, isAdmin, authStatus } = useUserSession()
const isCheckingAuth = computed(() => isMounted.value && !loggedIn.value && authStatus.value === 'verifying')
const { cartCount, toggleCart } = useCart()
const { site } = useSiteContent()

const navConfig = computed(() => site.value.navigation)

function isChildActive(to: string): boolean {
  const pathOnly = to.split('#')[0]?.split('?')[0] || '/'
  if (pathOnly === '/') return route.path === '/'
  return route.path === pathOnly || route.path.startsWith(`${pathOnly}/`)
}

const items = computed<NavigationMenuItem[]>(() =>
  navConfig.value.items.map((item) => {
    const hasChildren = Array.isArray(item.children) && item.children.length > 0
    const activeByPrefix = item.matchPrefix ? route.path.startsWith(item.matchPrefix) : false
    const activeByChild = hasChildren && item.children!.some(c => isChildActive(c.to))
    const active = activeByPrefix || activeByChild

    if (!hasChildren) {
      return {
        label: item.label,
        to: item.to,
        active
      }
    }

    return {
      label: item.label,
      active,
      children: item.children!.map(child => ({
        label: child.label,
        description: child.description,
        icon: child.icon,
        to: child.to
      }))
    }
  })
)

const supportLabel = computed(() => navConfig.value.supportLabel || 'Get Support')
const supportTo = computed(() => navConfig.value.supportTo || '/chat')
const signInLabel = computed(() => navConfig.value.signInLabel || 'Sign in')
const accountLabel = computed(() => navConfig.value.accountLabel || 'My Account')
</script>

<template>
  <UHeader>
    <template #left>
      <NuxtLink
        to="/"
        class="focus:outline-none shrink-0"
      >
        <AppLogo class="w-auto h-6 shrink-0" />
      </NuxtLink>
    </template>

    <UNavigationMenu
      :items="items"
      variant="link"
      :ui="{
        list: 'flex items-center gap-0.5',
        link: 'whitespace-nowrap shrink-0 text-sm'
      }"
    />

    <template #right>
      <UButton
        :label="supportLabel"
        :to="supportTo"
        color="neutral"
        variant="ghost"
        size="sm"
        class="hidden md:inline-flex whitespace-nowrap shrink-0 text-sm"
      />

      <ClientOnly>
        <UTooltip :text="cartCount > 0 ? `Cart (${cartCount} items)` : 'Cart'">
          <UButton
            color="neutral"
            variant="ghost"
            square
            class="relative shrink-0"
            aria-label="Open Cart"
            @click="toggleCart"
          >
            <UIcon
              name="i-lucide-shopping-bag"
              class="size-5"
            />
            <span
              v-if="cartCount > 0"
              class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center leading-none tabular-nums"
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
            aria-label="Open Cart"
            icon="i-lucide-shopping-bag"
          />
        </template>
      </ClientOnly>

      <UColorModeButton class="shrink-0" />

      <div class="flex items-center gap-2 shrink-0">
        <div
          v-if="isCheckingAuth"
          class="flex items-center gap-2 shrink-0"
          aria-hidden="true"
        >
          <div class="hidden sm:block h-8 w-20 rounded-md bg-gray-200 dark:bg-gray-800 animate-pulse" />
          <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" />
        </div>

        <template v-else-if="!loggedIn">
          <UButton
            :label="signInLabel"
            color="primary"
            size="sm"
            to="/login"
            class="whitespace-nowrap shrink-0"
          />
        </template>

        <template v-else>
          <UButton
            v-if="isAdmin"
            label="Admin"
            icon="i-lucide-shield-check"
            color="primary"
            variant="subtle"
            size="sm"
            to="/admin"
            class="hidden sm:inline-flex whitespace-nowrap shrink-0"
          />
          <UButton
            v-else
            :label="accountLabel"
            icon="i-lucide-user"
            color="neutral"
            variant="outline"
            size="sm"
            to="/dashboard"
            class="hidden sm:inline-flex whitespace-nowrap shrink-0"
          />
          <UserMenu class="w-auto shrink-0" />
        </template>
      </div>
    </template>

    <!-- Mobile Hamburger Drawer (mirrors identical 5 menus + utilities) -->
    <template #body>
      <UNavigationMenu
        :items="items"
        orientation="vertical"
        class="-mx-2.5"
      />

      <USeparator class="my-5" />

      <div class="flex flex-col gap-2.5">
        <UButton
          :label="supportLabel"
          icon="i-lucide-headphones"
          color="neutral"
          variant="outline"
          :to="supportTo"
          block
        />

        <ClientOnly>
          <UButton
            :label="`Cart (${cartCount})`"
            icon="i-lucide-shopping-bag"
            color="primary"
            variant="soft"
            block
            @click="toggleCart"
          />

          <template #fallback>
            <UButton
              label="Cart"
              icon="i-lucide-shopping-bag"
              color="primary"
              variant="soft"
              block
              @click="toggleCart"
            />
          </template>
        </ClientOnly>

        <div
          v-if="isCheckingAuth"
          class="h-9 w-full rounded-md bg-gray-200 dark:bg-gray-800 animate-pulse"
          aria-hidden="true"
        />

        <template v-else-if="!loggedIn">
          <UButton
            :label="signInLabel"
            color="primary"
            to="/login"
            block
          />
        </template>

        <template v-else>
          <UButton
            v-if="isAdmin"
            label="Admin Portal"
            icon="i-lucide-shield-check"
            color="primary"
            variant="subtle"
            to="/admin"
            block
          />
          <UButton
            :label="accountLabel"
            icon="i-lucide-layout-dashboard"
            color="neutral"
            variant="outline"
            to="/dashboard"
            block
          />
          <UButton
            label="My Orders"
            icon="i-lucide-receipt"
            color="neutral"
            variant="ghost"
            to="/dashboard/orders"
            block
          />
          <UButton
            label="Account Settings"
            icon="i-lucide-settings"
            color="neutral"
            variant="ghost"
            to="/dashboard/settings"
            block
          />
        </template>
      </div>
    </template>
  </UHeader>
</template>

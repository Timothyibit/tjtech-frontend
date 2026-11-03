<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { computed, ref, onMounted } from 'vue'

defineProps<{
  collapsed?: boolean
}>()

const colorMode = useColorMode()
const { user, isAdmin, clearSession, fetchUser, token, getStoredToken } = useUserSession()
const isTimeout = ref(false)

// On mount, if a token exists but user profile is not yet in memory, trigger fetch with fallback timeout
onMounted(() => {
  if (!user.value && getStoredToken()) {
    fetchUser().finally(() => {
      isTimeout.value = true
    })
    // 4.5s fallback guarantee so the navbar skeleton never hangs forever
    setTimeout(() => {
      isTimeout.value = true
    }, 4500)
  } else {
    isTimeout.value = true
  }
})

// Safe, authentic username without any hardcoded mock fallback
const userName = computed(() => {
  if (user.value) {
    return user.value.name || user.value.username || user.value.email?.split('@')[0] || 'User'
  }
  return 'My Account'
})

const userAvatarUrl = computed(() => user.value?.avatar || null)

const items = computed<DropdownMenuItem[][]>(() => [
  // 1. User Identity Header with Profile Details
  ...(userName.value ? [[{
    type: 'label' as const,
    label: userName.value,
    avatar: {
      src: userAvatarUrl.value || undefined,
      alt: userName.value
    }
  }]] : []),

  // 2. Core App Navigation (Dashboard & Orders)
  [
    {
      label: 'Dashboard',
      icon: 'i-lucide-layout-dashboard',
      to: '/dashboard'
    },
    {
      label: 'My Orders',
      icon: 'i-lucide-shopping-bag',
      to: '/dashboard/orders'
    },
    {
      label: 'Edit Profile & Avatar',
      icon: 'i-lucide-user-pen',
      to: '/dashboard/settings'
    }
  ],

  // 3. Admin Panel (Conditionally visible to administrators only)
  ...(isAdmin.value ? [[{
    label: 'Admin Control Panel',
    icon: 'i-lucide-shield-alert',
    to: '/admin',
    color: 'primary' as const
  }]] : []),

  // 4. Clean Theme Switcher
  [{
    label: 'Appearance',
    icon: colorMode.value === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun',
    children: [
      {
        label: 'Light Mode',
        icon: 'i-lucide-sun',
        type: 'checkbox',
        checked: colorMode.value === 'light',
        onSelect(e: Event) {
          e.preventDefault()
          colorMode.preference = 'light'
        }
      },
      {
        label: 'Dark Mode',
        icon: 'i-lucide-moon',
        type: 'checkbox',
        checked: colorMode.value === 'dark',
        onSelect(e: Event) {
          e.preventDefault()
          colorMode.preference = 'dark'
        }
      },
      {
        label: 'System Preference',
        icon: 'i-lucide-laptop',
        type: 'checkbox',
        checked: colorMode.preference === 'system',
        onSelect(e: Event) {
          e.preventDefault()
          colorMode.preference = 'system'
        }
      }
    ]
  }],

  // 5. Sign Out
  [{
    label: 'Log out',
    icon: 'i-lucide-log-out',
    color: 'error' as const,
    onSelect() {
      clearSession()
    }
  }]
])
</script>

<template>
  <!-- Loading skeleton only while actively waiting for network response up to timeout -->
  <div v-if="!user && !isTimeout" class="flex items-center gap-2 p-1.5 shrink-0">
    <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse shrink-0" />
    <div v-if="!collapsed" class="hidden lg:block h-4 w-20 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
  </div>

  <UDropdownMenu
    v-else
    :items="items"
    :content="{ align: 'end', collisionPadding: 12 }"
    :ui="{ content: collapsed ? 'w-48' : 'w-56' }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      block
      :square="collapsed"
      class="data-[state=open]:bg-elevated w-auto lg:w-full px-1.5 lg:px-2.5 shrink-0 flex items-center gap-2 cursor-pointer"
    >
      <UserAvatar
        :src="userAvatarUrl"
        :name="userName"
        size="sm"
      />

      <span v-if="!collapsed" class="hidden lg:block truncate max-w-[100px] text-left text-sm font-medium">
        {{ userName }}
      </span>

      <UIcon
        v-if="!collapsed"
        name="i-lucide-chevron-down"
        class="hidden lg:inline-flex text-muted text-xs shrink-0"
      />
    </UButton>
  </UDropdownMenu>
</template>
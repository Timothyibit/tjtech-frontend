<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { computed } from 'vue'
import { resolveAvatarUrl } from '../utils/resolveAvatarUrl'

defineProps<{
  collapsed?: boolean
}>()

const config = useRuntimeConfig()
const colorMode = useColorMode()
const { user, isAdmin, authStatus, clearSession } = useUserSession()

const userName = computed(() => {
  if (!user.value) return ''
  return user.value.name || user.value.username || user.value.email?.split('@')[0] || 'User'
})

const rawAvatarUrl = computed(() => user.value?.avatar || null)

const resolvedDropdownAvatarUrl = computed(() => {
  return resolveAvatarUrl(rawAvatarUrl.value, config.public.apiBaseUrl) || undefined
})

const items = computed<DropdownMenuItem[][]>(() => [
  ...(userName.value
    ? [[{
        type: 'label' as const,
        label: userName.value,
        avatar: {
          src: resolvedDropdownAvatarUrl.value,
          alt: userName.value
        }
      }]]
    : []),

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
      label: 'Saved Favorites',
      icon: 'i-lucide-heart',
      to: '/dashboard/favorites'
    },
    {
      label: 'Edit Profile & Avatar',
      icon: 'i-lucide-user-pen',
      to: '/dashboard/settings'
    },
    {
      label: 'Security & 2FA',
      icon: 'i-lucide-shield-check',
      to: '/dashboard/settings/security'
    }
  ],

  ...(isAdmin.value
    ? [[{
        label: 'Admin Control Panel',
        icon: 'i-lucide-shield-alert',
        to: '/admin',
        color: 'primary' as const
      }]]
    : []),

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
  <div
    v-if="!user && authStatus === 'verifying'"
    class="flex items-center gap-2 p-1.5 shrink-0"
  >
    <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse shrink-0" />
    <div
      v-if="!collapsed"
      class="hidden lg:block h-4 w-20 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"
    />
  </div>

  <UDropdownMenu
    v-else-if="user"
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
        :src="rawAvatarUrl"
        :name="userName"
        size="sm"
      />

      <span
        v-if="!collapsed"
        class="hidden lg:block truncate max-w-[100px] text-left text-sm font-medium"
      >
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

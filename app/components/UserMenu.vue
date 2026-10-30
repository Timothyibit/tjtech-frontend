<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { computed } from 'vue'

defineProps<{
  collapsed?: boolean
}>()

const colorMode = useColorMode()
const { user, isAdmin, clearSession } = useUserSession()

// Extracts initials from the user's name (e.g., "John Doe" -> "JD", "Timothy" -> "TI")
const userInitials = computed(() => {
  const name = user.value?.name || user.value?.username || 'U'
  const parts = name.trim().split(' ')
  if (parts.length > 1) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
})

const items = computed<DropdownMenuItem[][]>(() => [
  // 1. User Identity Header
  [{
    type: 'label',
    label: user.value?.name || user.value?.username || 'My Account',
    avatar: {
      src: user.value?.avatar || undefined,
      alt: user.value?.name || user.value?.username || 'User',
      text: !user.value?.avatar ? userInitials.value : undefined
    }
  }],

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
      label: 'Profile & Settings',
      icon: 'i-lucide-settings',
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
  <UDropdownMenu
    :items="items"
    :content="{ align: 'end', collisionPadding: 12 }"
    :ui="{ content: collapsed ? 'w-48' : 'w-56' }"
  >
    <UButton
      v-bind="{
        label: collapsed ? undefined : (user?.name || user?.username || 'Account'),
        trailingIcon: collapsed ? undefined : 'i-lucide-chevron-down'
      }"
      :avatar="{
        src: user?.avatar || undefined,
        alt: user?.name || user?.username || 'User',
        text: !user?.avatar ? userInitials : undefined
      }"
      color="neutral"
      variant="ghost"
      block
      :square="collapsed"
      class="data-[state=open]:bg-elevated w-auto lg:w-full px-1.5 lg:px-2.5 shrink-0"
      :ui="{
        label: 'hidden lg:block truncate max-w-[100px] text-left text-sm font-medium',
        trailingIcon: 'hidden lg:inline-flex text-muted text-xs'
      }"
    />
  </UDropdownMenu>
</template>
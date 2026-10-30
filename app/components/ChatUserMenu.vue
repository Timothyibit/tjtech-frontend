<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { computed } from 'vue'

defineProps<{
  collapsed?: boolean
}>()

const colorMode = useColorMode()
const { user, isAdmin, clearSession } = useUserSession()

const items = computed<DropdownMenuItem[][]>(() => {
  if (!user.value) {
    return [[{ label: 'Loading...', type: 'label' }]]
  }

  return [
    [
      {
        type: 'label',
        label: user.value.name || user.value.username || 'My Account',
        avatar: {
          src: user.value.avatar || undefined,
          alt: user.value.name || 'User'
        }
      }
    ],
    // Direct link to dashboard and customer features
    [
      {
        label: 'Customer Dashboard',
        icon: 'i-lucide-layout-dashboard',
        to: '/dashboard'
      },
      {
        label: 'My Orders',
        icon: 'i-lucide-shopping-bag',
        to: '/dashboard/orders'
      },
      {
        label: 'Settings',
        icon: 'i-lucide-settings',
        to: '/dashboard/settings'
      }
    ],
    // Inject admin link if authenticated account has Spatie admin role
    ...(isAdmin.value ? [[{
      label: 'System Admin Panel',
      icon: 'i-lucide-shield-alert',
      to: '/admin',
      color: 'primary' as const
    }]] : []),
    [
      {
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
            onUpdateChecked(checked: boolean) {
              if (checked) colorMode.preference = 'dark'
            },
            onSelect(e: Event) {
              e.preventDefault()
            }
          }
        ]
      }
    ],
    [
      {
        label: 'Log out',
        icon: 'i-lucide-log-out',
        color: 'error' as const,
        onSelect() {
          clearSession()
        }
      }
    ]
  ]
})
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'center', collisionPadding: 12 }"
    :ui="{
      content: collapsed ? 'w-48' : 'w-56'
    }"
  >
    <UButton
      v-bind="{
        label: collapsed ? undefined : (user?.name || user?.username || 'User'),
        trailingIcon: collapsed ? undefined : 'i-lucide-chevrons-up-down'
      }"
      :avatar="{
        src: user?.avatar || undefined,
        alt: user?.name || user?.username || 'User'
      }"
      color="neutral"
      variant="ghost"
      block
      :square="collapsed"
      class="data-[state=open]:bg-elevated"
      :ui="{
        trailingIcon: 'text-dimmed'
      }"
    />
  </UDropdownMenu>
</template>
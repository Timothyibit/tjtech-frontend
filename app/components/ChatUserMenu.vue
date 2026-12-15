<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { computed } from 'vue'
import { resolveAvatarUrl } from '../utils/resolveAvatarUrl'

defineProps<{
  collapsed?: boolean
}>()

const config = useRuntimeConfig()
const colorMode = useColorMode()
const { user, isAdmin, clearSession } = useUserSession()

const userName = computed(() => user.value?.name || user.value?.username || 'User')
const rawAvatarUrl = computed(() => user.value?.avatar || null)
const resolvedDropdownAvatarUrl = computed(() => {
  return resolveAvatarUrl(rawAvatarUrl.value, config.public.apiBaseUrl) || undefined
})

const items = computed<DropdownMenuItem[][]>(() => {
  if (!user.value) {
    return [[{ label: 'Loading...', type: 'label' }]]
  }

  return [
    [
      {
        type: 'label',
        label: userName.value,
        avatar: {
          src: resolvedDropdownAvatarUrl.value,
          alt: userName.value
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
    // Inject admin link if authenticated account has Spatie admin role
    ...(isAdmin.value
      ? [[{
          label: 'System Admin Panel',
          icon: 'i-lucide-shield-alert',
          to: '/admin',
          color: 'primary' as const
        }]]
      : []),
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
      color="neutral"
      variant="ghost"
      block
      :square="collapsed"
      class="data-[state=open]:bg-elevated flex items-center gap-2"
    >
      <UserAvatar
        :src="rawAvatarUrl"
        :name="userName"
        size="sm"
      />
      <span
        v-if="!collapsed"
        class="truncate text-left text-sm font-medium"
      >
        {{ userName }}
      </span>
      <UIcon
        v-if="!collapsed"
        name="i-lucide-chevrons-up-down"
        class="text-dimmed ms-auto text-xs"
      />
    </UButton>
  </UDropdownMenu>
</template>

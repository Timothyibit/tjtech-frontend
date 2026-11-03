<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { Member } from '~/types'

defineProps<{
  members: Member[]
}>()

const emit = defineEmits<{
  (e: 'remove', member: Member): void
  (e: 'update:role', member: Member, role: 'member' | 'owner'): void
}>()

const toast = useToast()

function getMenuItems(member: Member): DropdownMenuItem[] {
  return [
    {
      label: 'Copy email / username',
      icon: 'i-lucide-copy',
      onSelect: () => {
        navigator.clipboard?.writeText(member.username)
        toast.add({ title: 'Copied', description: `@${member.username} copied to clipboard.` })
      }
    },
    {
      label: 'Remove member',
      icon: 'i-lucide-trash',
      color: 'error' as const,
      onSelect: () => {
        emit('remove', member)
      }
    }
  ]
}

function onRoleChange(member: Member, newRole: any) {
  emit('update:role', member, newRole)
}
</script>

<template>
  <ul role="list" class="divide-y divide-default">
    <li
      v-for="(member, index) in members"
      :key="member.username || index"
      class="flex items-center justify-between gap-3 py-3 px-4 sm:px-6"
    >
      <div class="flex items-center gap-3 min-w-0">
        <UAvatar
          v-bind="member.avatar"
          size="md"
        />

        <div class="text-sm min-w-0">
          <p class="text-highlighted font-medium truncate">
            {{ member.name }}
          </p>
          <p class="text-muted truncate">
            @{{ member.username }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <USelect
          :model-value="member.role"
          :items="['member', 'owner']"
          color="neutral"
          :ui="{ value: 'capitalize', item: 'capitalize' }"
          @update:model-value="(val) => onRoleChange(member, val as any)"
        />

        <UDropdownMenu :items="getMenuItems(member)" :content="{ align: 'end' }">
          <UButton
            icon="i-lucide-ellipsis-vertical"
            color="neutral"
            variant="ghost"
          />
        </UDropdownMenu>
      </div>
    </li>
  </ul>
</template>

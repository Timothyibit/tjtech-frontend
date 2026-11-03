<script setup lang="ts">
import type { Member } from '~/types'

const toast = useToast()

const { data: remoteMembers } = useFetch<Member[]>('/api/members', { 
  lazy: true,
  default: () => [] 
})

// Local reactive state for instant mutations
const localMembers = ref<Member[]>([])

watch(remoteMembers, (newVal) => {
  if (newVal && newVal.length > 0) {
    localMembers.value = [...newVal]
  }
}, { immediate: true })

const q = ref('')

const filteredMembers = computed(() => {
  return localMembers.value.filter((member) => {
    return member.name.search(new RegExp(q.value, 'i')) !== -1 || member.username.search(new RegExp(q.value, 'i')) !== -1
  })
})

const isInviteModalOpen = ref(false)
const isSubmitting = ref(false)
const inviteForm = reactive({
  name: '',
  email: '',
  role: 'member' as 'member' | 'owner'
})

const onOpenInvite = () => {
  inviteForm.name = ''
  inviteForm.email = ''
  inviteForm.role = 'member'
  isInviteModalOpen.value = true
}

const sendInvite = () => {
  if (!inviteForm.email) {
    toast.add({ title: 'Validation Error', description: 'Please enter a valid email address.', color: 'error' })
    return
  }
  isSubmitting.value = true

  const username = inviteForm.name
    ? inviteForm.name.toLowerCase().replace(/[^a-z0-9]/g, '_')
    : inviteForm.email.split('@')[0]

  const newMember: Member = {
    name: inviteForm.name || username,
    username: username,
    role: inviteForm.role,
    avatar: {
      src: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`
    }
  }

  localMembers.value.push(newMember)
  toast.add({
    title: 'Invitation Dispatched',
    description: `Invitation sent to ${inviteForm.email} as ${inviteForm.role.toUpperCase()}.`,
    color: 'success'
  })

  isSubmitting.value = false
  isInviteModalOpen.value = false
}

const handleRemoveMember = (member: Member) => {
  if (member.role === 'owner' && localMembers.value.filter(m => m.role === 'owner').length <= 1) {
    toast.add({
      title: 'Action Prohibited',
      description: 'The platform must retain at least one administrative owner.',
      color: 'warning'
    })
    return
  }

  localMembers.value = localMembers.value.filter(m => m.username !== member.username)
  toast.add({
    title: 'Member Removed',
    description: `${member.name} has been removed from the team.`,
    color: 'success'
  })
}

const handleUpdateRole = (member: Member, newRole: 'member' | 'owner') => {
  const target = localMembers.value.find(m => m.username === member.username)
  if (target) {
    target.role = newRole
    toast.add({
      title: 'Role Updated',
      description: `${member.name}'s role changed to ${newRole.toUpperCase()}.`,
      color: 'success'
    })
  }
}
</script>

<template>
  <div>
    <UPageCard
      title="Members"
      description="Manage access and invite new team members to T-J Tech administrative workspace."
      variant="naked"
      orientation="horizontal"
      class="mb-4"
    >
      <UButton
        label="Invite people"
        color="neutral"
        icon="i-lucide-user-plus"
        class="w-fit lg:ms-auto"
        @click="onOpenInvite"
      />
    </UPageCard>

    <UPageCard variant="subtle" :ui="{ container: 'p-0 sm:p-0 gap-y-0', wrapper: 'items-stretch', header: 'p-4 mb-0 border-b border-default' }">
      <template #header>
        <UInput
          v-model="q"
          icon="i-lucide-search"
          placeholder="Search team members..."
          autofocus
          class="w-full"
        />
      </template>

      <SettingsMembersList 
        :members="filteredMembers" 
        @remove="handleRemoveMember"
        @update:role="handleUpdateRole"
      />
    </UPageCard>

    <!-- Invite Modal -->
    <UModal v-model:open="isInviteModalOpen" title="Invite New Member" description="Send an email invitation to join the T-J Tech administrative console.">
      <template #body>
        <div class="flex flex-col gap-4">
          <UFormField label="Full Name" required>
            <UInput v-model="inviteForm.name" placeholder="e.g. Adeola Williams" class="w-full" />
          </UFormField>

          <UFormField label="Email Address" required>
            <UInput v-model="inviteForm.email" type="email" placeholder="colleague@tjtech.com" class="w-full" />
          </UFormField>

          <UFormField label="Role & Permissions" required>
            <USelect 
              v-model="inviteForm.role" 
              :items="[
                { label: 'Member (Read & Operations)', value: 'member' },
                { label: 'Owner (Full Admin Control)', value: 'owner' }
              ]"
              class="w-full"
            />
          </UFormField>
        </div>
      </template>

      <template #footer>
        <div class="flex items-center justify-end gap-2 w-full">
          <UButton label="Cancel" color="neutral" variant="ghost" @click="isInviteModalOpen = false" />
          <UButton 
            label="Send Invitation" 
            color="primary" 
            icon="i-lucide-send" 
            :loading="isSubmitting"
            @click="sendInvite" 
          />
        </div>
      </template>
    </UModal>
  </div>
</template>

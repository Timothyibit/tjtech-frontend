<script setup lang="ts">
import type { Member } from '~/types'

interface BackendMember extends Member {
  id: number
  email: string
}

const config = useRuntimeConfig()
const toast = useToast()
const { user: currentUser } = useUserSession()

const members = ref<BackendMember[]>([])
const pending = ref(true)
const loadError = ref<string | null>(null)

const isAdminRecord = (u: any) => {
  if (!u) return false
  if (u.is_admin === true || u.is_admin === 1) return true
  if (typeof u.role === 'string' && ['admin', 'superadmin', 'super-admin', 'administrator'].includes(u.role.toLowerCase())) return true
  if (Array.isArray(u.roles)) {
    return u.roles.some((r: any) => {
      const name = typeof r === 'string' ? r : r?.name
      return typeof name === 'string' && ['admin', 'superadmin', 'super-admin', 'administrator'].includes(name.toLowerCase())
    })
  }
  return false
}

const refresh = async () => {
  pending.value = true
  loadError.value = null
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers`)
    const list = Array.isArray(res) ? res : (res?.data || [])
    members.value = list
      .filter(isAdminRecord)
      .map((u: any) => ({
        id: u.id,
        name: u.name || u.email,
        email: u.email,
        username: u.email,
        role: 'owner' as const,
        avatar: {
          src: u.avatar || undefined,
          alt: u.name || u.email
        }
      }))
  } catch (error: any) {
    loadError.value = error?.response?._data?.message || error?.message || 'Unable to load workspace members from backend API.'
    members.value = []
  } finally {
    pending.value = false
  }
}

onMounted(() => {
  refresh()
})

const q = ref('')

const filteredMembers = computed(() => {
  return members.value.filter((member) => {
    return member.name.search(new RegExp(q.value, 'i')) !== -1 || member.username.search(new RegExp(q.value, 'i')) !== -1
  })
})

const isInviteModalOpen = ref(false)
const isSubmitting = ref(false)
const inviteForm = reactive({
  name: '',
  email: '',
  role: 'owner' as 'member' | 'owner'
})

const onOpenInvite = () => {
  inviteForm.name = ''
  inviteForm.email = ''
  inviteForm.role = 'owner'
  isInviteModalOpen.value = true
}

const sendInvite = async () => {
  if (!inviteForm.email) {
    toast.add({ title: 'Validation Error', description: 'Please enter a valid email address.', color: 'error' })
    return
  }
  isSubmitting.value = true
  try {
    // Check if an account already exists and promote it, or create & promote via backend
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers`)
    const allUsers = Array.isArray(res) ? res : (res?.data || [])
    const existing = allUsers.find((u: any) => (u.email || '').toLowerCase() === inviteForm.email.toLowerCase().trim())

    if (!existing) {
      throw new Error('No registered user found with that email. Ask them to register first, then promote them here.')
    }

    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${existing.id}/role`, {
      method: 'PUT',
      body: { role: inviteForm.role === 'owner' ? 'admin' : 'user' }
    })

    toast.add({
      title: 'Member Access Updated',
      description: `${existing.email} updated on the backend.`,
      color: 'success'
    })
    isInviteModalOpen.value = false
    await refresh()
  } catch (error: any) {
    toast.add({
      title: 'Action Failed',
      description: error?.response?._data?.message || error?.message || 'Could not add team member.',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
  }
}

const handleRemoveMember = async (member: Member) => {
  const target = member as BackendMember
  if (currentUser.value?.id && target.id === currentUser.value.id) {
    toast.add({
      title: 'Action Prohibited',
      description: 'You cannot remove your own active administrator privileges.',
      color: 'warning'
    })
    return
  }

  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${target.id}/role`, {
      method: 'PUT',
      body: { role: 'user' }
    })
    toast.add({
      title: 'Admin Access Revoked',
      description: `${member.name} has been demoted to standard user.`,
      color: 'success'
    })
    await refresh()
  } catch (error: any) {
    toast.add({
      title: 'Update Failed',
      description: error?.response?._data?.message || 'Could not update member access on backend.',
      color: 'error'
    })
  }
}

const handleUpdateRole = async (member: Member, newRole: 'member' | 'owner') => {
  const target = member as BackendMember
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${target.id}/role`, {
      method: 'PUT',
      body: { role: newRole === 'owner' ? 'admin' : 'user' }
    })
    toast.add({
      title: 'Role Updated',
      description: `${member.name}'s role updated on the backend.`,
      color: 'success'
    })
    await refresh()
  } catch (error: any) {
    toast.add({
      title: 'Update Failed',
      description: error?.response?._data?.message || 'Could not update role on backend.',
      color: 'error'
    })
  }
}
</script>

<template>
  <div>
    <UPageCard
      title="Members"
      description="Manage administrator access for T-J Tech workspace accounts."
      variant="naked"
      orientation="horizontal"
      class="mb-4"
    >
      <UButton
        label="Grant Admin Access"
        color="neutral"
        icon="i-lucide-user-plus"
        class="w-fit lg:ms-auto"
        @click="onOpenInvite"
      />
    </UPageCard>

    <UAlert
      v-if="loadError"
      icon="i-lucide-alert-triangle"
      color="error"
      variant="subtle"
      title="Backend Error"
      :description="loadError"
      :actions="[{ label: 'Retry', onClick: refresh }]"
      class="mb-4"
    />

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

      <div v-if="pending" class="p-4 space-y-3">
        <USkeleton v-for="i in 3" :key="i" class="h-12 w-full" />
      </div>

      <div v-else-if="!filteredMembers.length" class="p-8 text-center text-sm text-muted">
        No administrator members found.
      </div>

      <SettingsMembersList
        v-else
        :members="filteredMembers"
        @remove="handleRemoveMember"
        @update:role="handleUpdateRole"
      />
    </UPageCard>

    <UModal v-model:open="isInviteModalOpen" title="Grant Admin Access" description="Promote an existing registered user account to administrator.">
      <template #body>
        <div class="flex flex-col gap-4">
          <UFormField label="Email Address" required>
            <UInput v-model="inviteForm.email" type="email" placeholder="user@example.com" class="w-full" />
          </UFormField>

          <UFormField label="Role & Permissions" required>
            <USelect
              v-model="inviteForm.role"
              :items="[
                { label: 'Owner (Full Admin Control)', value: 'owner' },
                { label: 'Member (Standard User)', value: 'member' }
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
            label="Update Access"
            color="primary"
            icon="i-lucide-shield-check"
            :loading="isSubmitting"
            @click="sendInvite"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>

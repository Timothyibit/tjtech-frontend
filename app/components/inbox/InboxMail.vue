<script setup lang="ts">
import { format } from 'date-fns'
import type { Mail } from '~/types'
import { ref } from 'vue'

const props = defineProps<{
  mail: Mail
}>()

const emits = defineEmits<{
  close: []
  updated: []
}>()

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken } = useUserSession()

const reply = ref('')
const loading = ref(false)
const updatingStatus = ref(false)

async function updateStatus(status: 'open' | 'waiting_agent' | 'replied' | 'resolved') {
  updatingStatus.value = true
  try {
    const token = getStoredToken()
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/support/conversations/${props.mail.id}/status`, {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: { status, markRead: true }
    })
    toast.add({
      title: 'Status Updated',
      description: `Conversation marked as ${status.replace('_', ' ')}.`,
      color: 'success'
    })
    emits('updated')
  } catch (err: unknown) {
    toast.add({
      title: 'Update Failed',
      description: (err as { data?: { statusMessage?: string } })?.data?.statusMessage || 'Could not update conversation status.',
      color: 'error'
    })
  } finally {
    updatingStatus.value = false
  }
}

const dropdownItems = [
  [
    {
      label: 'Mark Needs Agent',
      icon: 'i-lucide-clock',
      onSelect: () => updateStatus('waiting_agent')
    },
    {
      label: 'Mark Replied',
      icon: 'i-lucide-check',
      onSelect: () => updateStatus('replied')
    },
    {
      label: 'Mark Resolved',
      icon: 'i-lucide-check-circle-2',
      onSelect: () => updateStatus('resolved')
    }
  ]
]

async function sendReply(resolveAfter = false) {
  const text = reply.value.trim()
  if (!text || loading.value) return

  loading.value = true
  try {
    const token = getStoredToken()
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/support/conversations/${props.mail.id}/reply`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: {
        message: text,
        status: resolveAfter ? 'resolved' : 'replied'
      }
    })

    reply.value = ''
    toast.add({
      title: 'Reply Sent',
      description: 'Your reply was delivered to the customer’s in-app conversation thread.',
      icon: 'i-lucide-check-circle',
      color: 'success'
    })
    emits('updated')
  } catch (err: unknown) {
    toast.add({
      title: 'Send Failed',
      description: (err as { data?: { statusMessage?: string } })?.data?.statusMessage || 'Could not deliver reply.',
      icon: 'i-lucide-alert-circle',
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}

function senderBadge(senderType: string, senderName: string) {
  if (senderType === 'support_agent') {
    return { label: `${senderName} (Specialist)`, color: 'success' as const }
  }
  if (senderType === 'support_assistant') {
    return { label: 'Support Assistant', color: 'neutral' as const }
  }
  return { label: senderName || 'Customer', color: 'primary' as const }
}
</script>

<template>
  <UDashboardPanel id="inbox-2">
    <UDashboardNavbar
      :title="mail.subject"
      :toggle="false"
    >
      <template #leading>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          class="-ms-1.5"
          @click="emits('close')"
        />
      </template>

      <template #right>
        <UButton
          v-if="mail.status !== 'resolved'"
          label="Resolve"
          icon="i-lucide-check-circle-2"
          color="success"
          variant="subtle"
          size="xs"
          :loading="updatingStatus"
          @click="updateStatus('resolved')"
        />

        <UDropdownMenu :items="dropdownItems">
          <UButton
            icon="i-lucide-ellipsis-vertical"
            color="neutral"
            variant="ghost"
            :loading="updatingStatus"
          />
        </UDropdownMenu>
      </template>
    </UDashboardNavbar>

    <div
      class="flex flex-col sm:flex-row justify-between gap-2 p-4 sm:px-6 border-b border-default bg-elevated/30"
    >
      <div class="flex items-start gap-3">
        <UAvatar
          v-bind="mail.from.avatar"
          :alt="mail.from.name"
          size="lg"
        />

        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <p class="font-semibold text-highlighted">
              {{ mail.from.name }}
            </p>
            <UBadge
              :color="mail.channel === 'in_app_message' ? 'info' : 'neutral'"
              variant="subtle"
              size="xs"
            >
              {{ mail.channel === 'in_app_message' ? 'In-App Message' : 'Support Chat' }}
            </UBadge>
            <UBadge
              v-if="mail.category"
              color="neutral"
              variant="outline"
              size="xs"
              class="capitalize"
            >
              {{ mail.category }}
            </UBadge>
          </div>
          <p class="text-xs text-muted">
            {{ mail.from.email }}
          </p>
        </div>
      </div>

      <p class="text-muted text-xs sm:text-sm sm:mt-1">
        Last activity: {{ format(new Date(mail.date), 'dd MMM HH:mm') }}
      </p>
    </div>

    <div class="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
      <template v-if="mail.messages && mail.messages.length > 0">
        <div
          v-for="msg in mail.messages"
          :key="msg.id"
          class="rounded-xl p-3.5 border"
          :class="msg.role === 'user'
            ? 'bg-primary/5 border-primary/20 mr-6'
            : 'bg-elevated/50 border-default ml-6'"
        >
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <UBadge
              :color="senderBadge(msg.sender_type, msg.sender_name).color"
              variant="subtle"
              size="xs"
            >
              {{ senderBadge(msg.sender_type, msg.sender_name).label }}
            </UBadge>
            <span class="text-xs text-muted">
              {{ format(new Date(msg.created_at), 'dd MMM HH:mm') }}
            </span>
          </div>
          <p class="whitespace-pre-wrap text-sm text-highlighted">
            {{ msg.content }}
          </p>
        </div>
      </template>

      <p
        v-else
        class="whitespace-pre-wrap text-sm"
      >
        {{ mail.body }}
      </p>
    </div>

    <div class="pb-4 px-4 sm:px-6 shrink-0">
      <UCard
        variant="subtle"
        class="mt-auto"
        :ui="{ header: 'flex items-center gap-1.5 text-dimmed' }"
      >
        <template #header>
          <UIcon
            name="i-lucide-reply"
            class="size-4"
          />
          <span class="text-sm truncate">
            Send in-app reply to {{ mail.from.name }}
          </span>
        </template>

        <form @submit.prevent="sendReply(false)">
          <UTextarea
            v-model="reply"
            color="neutral"
            variant="none"
            required
            autoresize
            placeholder="Write a reply visible inside the customer's support conversation..."
            :rows="3"
            :disabled="loading"
            class="w-full"
            :ui="{ base: 'p-0 resize-none' }"
          />

          <div class="flex items-center justify-end gap-2 pt-2">
            <UButton
              type="button"
              color="success"
              variant="subtle"
              label="Reply & Resolve"
              icon="i-lucide-check-circle"
              :loading="loading"
              :disabled="!reply.trim()"
              @click="sendReply(true)"
            />
            <UButton
              type="submit"
              color="primary"
              :loading="loading"
              :disabled="!reply.trim()"
              label="Send Reply"
              icon="i-lucide-send"
            />
          </div>
        </form>
      </UCard>
    </div>
  </UDashboardPanel>
</template>

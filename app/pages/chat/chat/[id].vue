<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import type { UIMessage } from 'ai'

definePageMeta({
  layout: 'chat'
})

interface SupportThreadMessage extends UIMessage {
  senderType?: string
  senderName?: string
  createdAt?: string
  content?: string
}

interface SupportConversationPayload {
  id: string
  title?: string | null
  visibility?: 'public' | 'private'
  channel?: 'ai_support' | 'in_app_message'
  status?: string
  isOwner?: boolean
  messages?: SupportThreadMessage[]
}

const config = useRuntimeConfig()
const route = useRoute()
const toast = useToast()
const { user } = useUserSession()
const { getSupportHeaders } = useSupportVisitor()

const convId = computed(() => String(route.params.id || ''))

const { data, pending, refresh: refreshConversation } = await useAsyncData(
  () => `chat-${convId.value}`,
  () => $fetch<SupportConversationPayload>(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}`, {
    headers: getSupportHeaders(),
    credentials: 'include'
  }),
  { server: false, lazy: false, getCachedData: () => undefined }
)

const isOwner = computed(() => data.value?.isOwner ?? false)
const visibility = ref<'public' | 'private'>(data.value?.visibility ?? 'private')
const title = ref<string | null>(data.value?.title ?? null)
const channel = ref<'ai_support' | 'in_app_message'>(data.value?.channel ?? 'ai_support')
const status = ref<string>(data.value?.status ?? 'open')
const messageMode = ref<'ai_support' | 'in_app_message'>(data.value?.channel === 'in_app_message' ? 'in_app_message' : 'ai_support')

watch(data, (next) => {
  if (!next) return
  title.value = next.title ?? null
  visibility.value = next.visibility ?? 'private'
  channel.value = next.channel ?? 'ai_support'
  status.value = next.status ?? 'open'
  if (next.channel === 'in_app_message') {
    messageMode.value = 'in_app_message'
  }
}, { immediate: true })

const {
  dropzoneRef,
  dragging,
  open,
  files,
  uploading,
  uploadedFiles,
  removeFile,
  clearFiles
} = useFileUploadWithStatus(convId.value)

const { data: votes, refresh: refreshVotes } = await useAsyncData(
  () => `votes-${convId.value}`,
  () => $fetch<Array<{ chatId: string, messageId: string, isUpvoted: boolean }>>(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}/votes`, {
    headers: getSupportHeaders(),
    credentials: 'include'
  }),
  { server: false, immediate: Boolean(isOwner.value), default: () => [], getCachedData: () => undefined }
)

const input = ref('')
const activeMessages = ref<SupportThreadMessage[]>([])
const activeStatus = ref<'ready' | 'streaming'>('ready')
const promptError = ref<Error | undefined>(undefined)
const abortController = ref<AbortController | null>(null)
const hasTriggeredInitial = ref(false)

const statusBadge = computed(() => {
  switch (status.value) {
    case 'waiting_agent':
      return { label: 'Waiting on Specialist', color: 'warning' as const }
    case 'replied':
      return { label: 'Specialist Replied', color: 'success' as const }
    case 'resolved':
      return { label: 'Resolved', color: 'neutral' as const }
    default:
      return { label: 'Live Support', color: 'primary' as const }
  }
})

function stopStream() {
  abortController.value?.abort()
  abortController.value = null
  activeStatus.value = 'ready'
}

async function triggerStream() {
  if (uploading.value || activeStatus.value === 'streaming' || !data.value?.id) return

  activeStatus.value = 'streaming'
  promptError.value = undefined
  let replyBoxCreated = false
  abortController.value = new AbortController()

  try {
    const response = await fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${data.value.id}/stream`, {
      method: 'POST',
      credentials: 'include',
      signal: abortController.value.signal,
      headers: {
        ...getSupportHeaders(),
        'Content-Type': 'application/json',
        'Accept': 'text/plain'
      },
      body: JSON.stringify({
        messages: activeMessages.value.map(m => ({
          role: m.role,
          content: m.content || (m.parts && m.parts.length > 0 ? (m.parts[0] as { text?: string }).text : '')
        }))
      })
    })

    if (!response.ok) {
      let msg = `Support response unavailable (${response.status})`
      try {
        const errJson = await response.json()
        msg = errJson?.statusMessage || errJson?.message || msg
      } catch { /* ignore non-JSON error */ }
      throw new Error(msg)
    }

    if (!response.body) {
      throw new Error('No response received from support right now.')
    }

    const appendStreamDelta = (delta: string) => {
      if (!delta) return
      if (!replyBoxCreated) {
        activeMessages.value = [
          ...activeMessages.value,
          {
            id: `tmp-assistant-${Date.now()}`,
            role: 'assistant',
            senderType: 'support_assistant',
            senderName: 'T-J Technologies Support',
            content: delta,
            parts: [{ type: 'text', text: delta }]
          }
        ]
        replyBoxCreated = true
        return
      }

      const lastIndex = activeMessages.value.length - 1
      const targetMsg = activeMessages.value[lastIndex]
      if (targetMsg) {
        const nextContent = (targetMsg.content || '') + delta
        activeMessages.value.splice(lastIndex, 1, {
          ...targetMsg,
          content: nextContent,
          parts: [{ type: 'text', text: nextContent }]
        })
      }
    }

    const parseStreamLines = (lines: string[]) => {
      let delta = ''
      for (const rawLine of lines) {
        const line = rawLine.trim()
        if (!line) continue
        if (line.startsWith('0:')) {
          try {
            const parsed = JSON.parse(line.substring(2))
            if (typeof parsed === 'string') {
              delta += parsed
            }
          } catch { /* ignore malformed partial chunk */ }
        }
      }
      if (delta) {
        appendStreamDelta(delta)
      }
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (value) {
        buffer += decoder.decode(value, { stream: !done })
      }
      const lines = buffer.split('\n')
      buffer = done ? '' : (lines.pop() || '')
      parseStreamLines(lines)
      if (done) {
        if (buffer.trim()) {
          parseStreamLines([buffer])
          buffer = ''
        }
        break
      }
    }
  } catch (error: unknown) {
    if ((error as { name?: string })?.name !== 'AbortError') {
      const errMsg = (error as Error)?.message || 'Connection interrupted. Switch to Message Team below to send your message directly to our team.'
      promptError.value = new Error(errMsg)
      toast.add({
        title: 'Support Notice',
        description: errMsg,
        icon: 'i-lucide-alert-circle',
        color: 'error'
      })
    }
  } finally {
    abortController.value = null
    activeStatus.value = 'ready'

    try {
      const freshConv = await $fetch<SupportConversationPayload>(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}`, {
        headers: getSupportHeaders(),
        credentials: 'include'
      })
      if (freshConv?.messages && Array.isArray(freshConv.messages)) {
        mergeRemoteMessages(freshConv.messages)
        if (freshConv.title) title.value = freshConv.title
        if (freshConv.status) status.value = freshConv.status
        if (freshConv.channel) channel.value = freshConv.channel
      }
      await refreshNuxtData('user-chats-sidebar')
    } catch { /* ignore */ }
  }
}

function mergeRemoteMessages(remoteMessages: SupportThreadMessage[]) {
  if (!Array.isArray(remoteMessages)) return

  const current = activeMessages.value
  if (current.length === 0) {
    activeMessages.value = [...remoteMessages]
    return
  }

  const lastLocal = current[current.length - 1]
  const lastRemote = remoteMessages[remoteMessages.length - 1]

  // Never let a stale/shorter remote poll wipe a locally streamed assistant reply
  if (
    remoteMessages.length < current.length
    && lastLocal?.role === 'assistant'
    && lastRemote?.role !== 'assistant'
  ) {
    return
  }

  // If remote has strictly more messages or ends with an assistant reply covering our state, sync it cleanly
  if (remoteMessages.length >= current.length || lastRemote?.role === 'assistant') {
    activeMessages.value = [...remoteMessages]
  }
}

async function sendDirectInAppMessage(textToSend: string, parts: Array<Record<string, unknown>>, escalate = false) {
  if (!data.value?.id) return
  activeStatus.value = 'streaming'

  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${data.value.id}/messages`, {
      method: 'POST',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: {
        content: textToSend,
        parts,
        customerName: user.value?.name || undefined,
        customerEmail: user.value?.email || undefined,
        escalateToAgent: escalate || messageMode.value === 'in_app_message'
      }
    })

    channel.value = 'in_app_message'
    status.value = 'waiting_agent'
    messageMode.value = 'in_app_message'

    const freshConv = await $fetch<SupportConversationPayload>(`${config.public.apiBaseUrl}/v1/support/conversations/${data.value.id}`, {
      headers: getSupportHeaders(),
      credentials: 'include'
    })
    if (freshConv?.messages) {
      activeMessages.value = [...freshConv.messages]
    }

    await refreshNuxtData('user-chats-sidebar')

    toast.add({
      title: 'Message sent to Support Team',
      description: 'Our specialist team received your message and will reply in this thread.',
      icon: 'i-lucide-check-circle',
      color: 'success'
    })
  } catch (error: unknown) {
    toast.add({
      title: 'Send failed',
      description: (error as { data?: { message?: string, statusMessage?: string }, message?: string })?.data?.message || (error as { data?: { statusMessage?: string } })?.data?.statusMessage || (error as Error)?.message || 'Could not send message.',
      icon: 'i-lucide-alert-circle',
      color: 'error'
    })
  } finally {
    activeStatus.value = 'ready'
  }
}

watch(() => user.value?.id, () => {
  void refreshConversation()
  void refreshVotes()
})

watch(data, async (newData) => {
  if (newData?.messages && activeStatus.value !== 'streaming') {
    mergeRemoteMessages(newData.messages)

    if (
      !hasTriggeredInitial.value
      && newData.channel !== 'in_app_message'
      && activeMessages.value.length === 1
      && activeMessages.value[0]?.role === 'user'
    ) {
      hasTriggeredInitial.value = true
      await nextTick()
      await triggerStream()
    }
  }
}, { immediate: true })

let pollTimer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  pollTimer = setInterval(async () => {
    if (activeStatus.value === 'streaming' || !convId.value) return
    try {
      const fresh = await $fetch<SupportConversationPayload>(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}`, {
        headers: getSupportHeaders(),
        credentials: 'include'
      })
      if (fresh?.messages && fresh.messages.length > activeMessages.value.length) {
        mergeRemoteMessages(fresh.messages)
        status.value = fresh.status || status.value
        channel.value = fresh.channel || channel.value
      }
    } catch { /* ignore */ }
  }, 5000)
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

async function updateTitle(newTitle: string) {
  title.value = newTitle
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}`, {
      method: 'PATCH',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: { title: newTitle }
    })
    await refreshNuxtData('user-chats-sidebar')
  } catch {
    toast.add({ description: 'Failed to save conversation title.', icon: 'i-lucide-alert-circle', color: 'error' })
  }
}

async function switchToSpecialist() {
  messageMode.value = 'in_app_message'
  channel.value = 'in_app_message'
  status.value = 'waiting_agent'
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}`, {
      method: 'PATCH',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: { channel: 'in_app_message', status: 'waiting_agent' }
    })
    await refreshNuxtData('user-chats-sidebar')
    toast.add({
      title: 'Specialist mode enabled',
      description: 'Your next message goes directly to our support team inbox.',
      icon: 'i-lucide-user-round-check',
      color: 'info'
    })
  } catch { /* ignore */ }
}

async function handleSubmit() {
  const textToSend = input.value.trim()
  if (!textToSend || uploading.value || activeStatus.value === 'streaming') return

  const parts: UIMessage['parts'] = [
    { type: 'text', text: textToSend },
    ...(uploadedFiles.value as unknown as UIMessage['parts'])
  ]

  input.value = ''
  clearFiles()

  activeMessages.value = [
    ...activeMessages.value,
    {
      id: `tmp-${Date.now()}`,
      role: 'user',
      senderType: 'customer',
      senderName: user.value?.name || 'You',
      content: textToSend,
      parts
    }
  ]

  if (messageMode.value === 'in_app_message') {
    await sendDirectInAppMessage(textToSend, parts as unknown as Array<Record<string, unknown>>, true)
  } else {
    await triggerStream()
  }
}

const editingMessageId = ref<string | null>(null)
function startEdit(message: UIMessage) {
  if (editingMessageId.value) return
  editingMessageId.value = message.id
}

async function saveEdit(message: UIMessage, text: string) {
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}/messages`, {
      method: 'DELETE',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: { messageId: message.id, type: 'edit' }
    })

    editingMessageId.value = null
    const messageIndex = activeMessages.value.findIndex(m => m.id === message.id)
    if (messageIndex !== -1) {
      activeMessages.value.splice(messageIndex)
    }

    const parts: UIMessage['parts'] = [{ type: 'text', text }]
    activeMessages.value.push({
      id: `tmp-${Date.now()}`,
      role: 'user',
      content: text,
      parts
    })

    if (messageMode.value === 'in_app_message') {
      await sendDirectInAppMessage(text, parts as unknown as Array<Record<string, unknown>>, true)
    } else {
      await triggerStream()
    }
  } catch {
    toast.add({ description: 'Failed to save edit.', icon: 'i-lucide-alert-circle', color: 'error' })
  }
}

async function regenerateMessage(message: UIMessage) {
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}/messages`, {
      method: 'DELETE',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: { messageId: message.id, type: 'regenerate' }
    })

    const messageIndex = activeMessages.value.findIndex(m => m.id === message.id)
    if (messageIndex !== -1) {
      for (let i = messageIndex - 1; i >= 0; i--) {
        if (activeMessages.value[i]?.role === 'user') {
          activeMessages.value.splice(i + 1)
          await triggerStream()
          break
        }
      }
    }
  } catch {
    toast.add({ description: 'Could not refresh reply.', icon: 'i-lucide-alert-circle', color: 'error' })
  }
}

function getVote(messageId: string) {
  const vote = votes.value?.find(v => v.messageId === messageId)
  if (!vote) return null
  return !!vote.isUpvoted
}

async function vote(message: UIMessage, isUpvoted: boolean) {
  const snapshot = (votes.value ?? []).map(v => ({ ...v }))
  const toggling = getVote(message.id) === isUpvoted
  const next = toggling ? null : isUpvoted

  votes.value = next === null
    ? (votes.value ?? []).filter(v => v.messageId !== message.id)
    : [...(votes.value ?? []).filter(v => v.messageId !== message.id), { chatId: convId.value, messageId: message.id, isUpvoted: next }]

  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${convId.value}/votes`, {
      method: 'POST',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: next === null ? { messageId: message.id } : { messageId: message.id, isUpvoted: next }
    })
  } catch {
    votes.value = snapshot
    toast.add({ description: 'Failed to save feedback', icon: 'i-lucide-alert-circle', color: 'error' })
  }
}
</script>

<template>
  <ClientOnly>
    <template #fallback>
      <UContainer class="flex-1 flex flex-col justify-center items-center h-full pt-20">
        <UIcon
          name="i-lucide-loader-2"
          class="w-8 h-8 animate-spin text-gray-400"
        />
        <p class="mt-4 text-sm text-gray-500">
          Loading support conversation...
        </p>
      </UContainer>
    </template>

    <UContainer
      v-if="pending"
      class="flex-1 flex flex-col justify-center items-center h-full pt-20"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="w-8 h-8 animate-spin text-gray-400"
      />
      <p class="mt-4 text-sm text-gray-500">
        Loading support conversation...
      </p>
    </UContainer>

    <UDashboardPanel
      v-else-if="data?.id"
      id="chat"
      class="relative min-h-0 w-full"
      :ui="{ body: 'p-0 sm:p-0 overscroll-none' }"
    >
      <template #header>
        <Navbar>
          <template #title>
            <div class="flex items-center gap-2 min-w-0">
              <ChatTitle
                :chat-id="data.id"
                :title="title"
                :is-owner="isOwner"
                @update:title="updateTitle"
              />
              <UBadge
                :color="statusBadge.color"
                variant="subtle"
                size="xs"
                class="hidden sm:inline-flex shrink-0"
              >
                {{ statusBadge.label }}
              </UBadge>
            </div>
          </template>
          <div
            v-if="isOwner"
            class="flex items-center gap-1.5"
          >
            <UButton
              v-if="messageMode !== 'in_app_message'"
              label="Message Specialist"
              icon="i-lucide-user-round-check"
              size="xs"
              color="neutral"
              variant="outline"
              @click="switchToSpecialist"
            />
            <ChatVisibility
              :chat-id="data.id"
              :visibility="visibility"
              @update:visibility="visibility = $event"
            />
          </div>
        </Navbar>
      </template>

      <template #body>
        <div
          ref="dropzoneRef"
          class="flex flex-1 w-full"
        >
          <DragDropOverlay
            v-if="isOwner"
            :show="dragging"
          />

          <UContainer class="flex-1 flex flex-col gap-4 sm:gap-6 w-full max-w-4xl">
            <div
              v-if="channel === 'in_app_message' || status === 'waiting_agent'"
              class="mt-16 -mb-2"
            >
              <UAlert
                icon="i-lucide-mail-check"
                color="info"
                variant="subtle"
                title="Direct Support Messaging Active"
                description="Your messages are queued directly in the T-J Technologies Support Inbox. Specialist replies appear right here in this thread."
              />
            </div>

            <UChatMessages
              should-auto-scroll
              :messages="activeMessages"
              :status="activeStatus"
              :spacing-offset="isOwner ? 175 : 0"
              :class="[channel === 'in_app_message' || status === 'waiting_agent' ? 'pt-2' : 'pt-(--ui-header-height)', 'pb-4 sm:pb-6 w-full']"
            >
              <template #indicator>
                <div
                  v-if="activeStatus === 'streaming' && messageMode === 'ai_support' && activeMessages.length > 0 && activeMessages[activeMessages.length - 1]?.role === 'user'"
                  class="flex items-center gap-2 py-2 px-4"
                >
                  <div class="flex space-x-1">
                    <div class="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div class="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div class="w-2 h-2 bg-primary rounded-full animate-bounce" />
                  </div>
                  <span class="text-sm text-muted">T-J Technologies Support is typing...</span>
                </div>
              </template>

              <template #files="{ message, parts }">
                <ChatFilePreview
                  v-for="(part, index) in parts"
                  :key="`${message.id}-${index}`"
                  :name="getFileName(part.url)"
                  :type="part.mediaType"
                  :preview-url="part.url"
                  size="3xl"
                />
              </template>

              <template #content="{ message }">
                <div
                  v-if="message.role === 'assistant'"
                  class="flex items-center gap-1.5 mb-1"
                >
                  <UBadge
                    :color="(message as SupportThreadMessage).senderType === 'support_agent' ? 'success' : 'neutral'"
                    variant="subtle"
                    size="xs"
                  >
                    {{ (message as SupportThreadMessage).senderType === 'support_agent' ? ((message as SupportThreadMessage).senderName || 'Support Specialist') : 'T-J Technologies Support' }}
                  </UBadge>
                </div>
                <ChatMessageContent
                  v-if="message.parts && message.parts.length > 0"
                  :message="message"
                  :editing="isOwner && editingMessageId === message.id"
                  @save="saveEdit"
                  @cancel-edit="editingMessageId = null"
                />
                <div
                  v-else
                  class="prose dark:prose-invert break-words max-w-full"
                >
                  {{ (message as SupportThreadMessage).content }}
                </div>
              </template>

              <template
                v-if="isOwner"
                #actions="{ message }"
              >
                <ChatMessageActions
                  :message="message"
                  :streaming="activeStatus === 'streaming' && message.id === activeMessages[activeMessages.length - 1]?.id"
                  :editing="editingMessageId === message.id"
                  :vote="getVote(message.id)"
                  @vote="(_message, isUpvoted) => vote(_message, isUpvoted)"
                  @edit="startEdit"
                  @regenerate="regenerateMessage"
                />
              </template>
            </UChatMessages>

            <UChatPrompt
              v-if="isOwner"
              v-model="input"
              :error="promptError"
              :disabled="uploading"
              :placeholder="messageMode === 'in_app_message' ? 'Write a direct message to our support team...' : 'Reply to T-J Technologies Support...'"
              variant="subtle"
              class="sticky bottom-0 [view-transition-name:chat-prompt] rounded-b-none z-10 w-full"
              :ui="{ base: 'px-1.5' }"
              @submit="handleSubmit"
            >
              <template
                v-if="files.length > 0"
                #header
              >
                <ChatFiles
                  :files="files"
                  @remove="removeFile"
                />
              </template>

              <template #footer>
                <div class="flex items-center gap-2 flex-wrap">
                  <ChatFileUploadButton :open="open" />
                  <div class="inline-flex rounded-md border border-default p-0.5 bg-default/60">
                    <UButton
                      label="Quick Help"
                      size="xs"
                      :color="messageMode === 'ai_support' ? 'primary' : 'neutral'"
                      :variant="messageMode === 'ai_support' ? 'soft' : 'ghost'"
                      @click="messageMode = 'ai_support'"
                    />
                    <UButton
                      label="Message Team"
                      size="xs"
                      :color="messageMode === 'in_app_message' ? 'primary' : 'neutral'"
                      :variant="messageMode === 'in_app_message' ? 'soft' : 'ghost'"
                      @click="messageMode = 'in_app_message'"
                    />
                  </div>
                </div>

                <UChatPromptSubmit
                  :status="activeStatus"
                  :disabled="uploading || (activeStatus === 'ready' && !input.trim())"
                  color="primary"
                  size="sm"
                  @stop="stopStream"
                />
              </template>
            </UChatPrompt>
          </UContainer>
        </div>
      </template>
    </UDashboardPanel>

    <UContainer
      v-else
      class="flex-1 flex flex-col gap-4 sm:gap-6 h-full justify-center items-center text-center py-20"
    >
      <UIcon
        name="i-lucide-message-square-off"
        class="size-12 text-muted"
      />
      <h2 class="text-xl font-semibold text-highlighted">
        Support conversation not found
      </h2>
      <p class="text-sm text-muted max-w-md">
        This conversation may have been removed or belongs to another session.
      </p>
      <UButton
        label="Start a new support conversation"
        to="/chat"
        color="primary"
      />
    </UContainer>
  </ClientOnly>
</template>

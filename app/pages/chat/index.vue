<script setup lang="ts">
import { ref, computed, reactive } from 'vue'

definePageMeta({
  layout: 'chat'
})

const config = useRuntimeConfig()
const toast = useToast()
const { user } = useUserSession()
const { getSupportHeaders } = useSupportVisitor()

const activeTab = ref<'support_chat' | 'in_app_message'>('support_chat')
const input = ref('')
const loading = ref(false)
const chatId = ref(crypto.randomUUID())

const directForm = reactive({
  name: user.value?.name || '',
  email: user.value?.email || '',
  category: 'general',
  subject: '',
  message: ''
})

watch(user, (u) => {
  if (u) {
    if (!directForm.name && u.name) directForm.name = u.name
    if (!directForm.email && u.email) directForm.email = u.email
  }
}, { immediate: true })

const categoryOptions = [
  { label: 'General Inquiry', value: 'general' },
  { label: 'Orders & Billing', value: 'billing' },
  { label: 'Digital Downloads', value: 'downloads' },
  { label: 'Technical Support', value: 'technical' },
  { label: 'Custom Project / Enterprise', value: 'enterprise' }
]

const greeting = computed(() => {
  const hour = new Date().getHours()
  let timeGreeting = 'Good evening'
  if (hour < 12) timeGreeting = 'Good morning'
  else if (hour < 18) timeGreeting = 'Good afternoon'

  const name = user.value?.name?.split(' ')[0] || user.value?.username
  return name ? `${timeGreeting}, ${name}` : timeGreeting
})

const {
  dropzoneRef,
  dragging,
  open,
  files,
  uploading,
  uploadedFiles,
  removeFile,
  clearFiles
} = useFileUploadWithStatus(chatId.value)

async function createSupportChat(promptText: string) {
  const cleanPrompt = promptText.trim()
  if (!cleanPrompt || loading.value || uploading.value) return

  input.value = cleanPrompt
  loading.value = true

  const parts: Array<{
    type: string
    text?: string
    mediaType?: string
    url?: string
  }> = [{ type: 'text', text: cleanPrompt }]

  if (uploadedFiles.value.length > 0) {
    parts.push(...uploadedFiles.value)
  }

  const targetId = chatId.value

  try {
    const conv = await $fetch<{ id: string }>(`${config.public.apiBaseUrl}/v1/support/conversations`, {
      method: 'POST',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: {
        id: targetId,
        channel: 'ai_support',
        customerName: user.value?.name || undefined,
        customerEmail: user.value?.email || undefined,
        message: {
          role: 'user',
          content: cleanPrompt,
          parts
        }
      }
    })

    const convId = conv?.id || targetId
    clearFiles()
    await refreshNuxtData('user-chats-sidebar')
    await navigateTo(`/chat/chat/${convId}`)
  } catch (err: unknown) {
    toast.add({
      title: 'Could not start conversation',
      description: (err as { data?: { statusMessage?: string, message?: string }, message?: string })?.data?.statusMessage || (err as { data?: { message?: string } })?.data?.message || (err as Error)?.message || 'Please try again.',
      icon: 'i-lucide-alert-circle',
      color: 'error'
    })
    loading.value = false
  }
}

async function onSubmitPrompt() {
  await createSupportChat(input.value)
}

async function submitDirectMessage() {
  const text = directForm.message.trim()
  if (!text || loading.value) return

  loading.value = true
  const targetId = crypto.randomUUID()

  try {
    const conv = await $fetch<{ id: string }>(`${config.public.apiBaseUrl}/v1/support/conversations`, {
      method: 'POST',
      headers: getSupportHeaders(),
      credentials: 'include',
      body: {
        id: targetId,
        channel: 'in_app_message',
        category: directForm.category,
        title: directForm.subject.trim() || undefined,
        customerName: directForm.name.trim() || user.value?.name || 'Website Visitor',
        customerEmail: directForm.email.trim() || user.value?.email || undefined,
        message: {
          role: 'user',
          content: text,
          parts: [{ type: 'text', text }]
        }
      }
    })

    toast.add({
      title: 'Message sent to Support',
      description: 'Your message is in our support queue. You can follow replies right here.',
      icon: 'i-lucide-check-circle',
      color: 'success'
    })

    const convId = conv?.id || targetId
    directForm.subject = ''
    directForm.message = ''
    await refreshNuxtData('user-chats-sidebar')
    await navigateTo(`/chat/chat/${convId}`)
  } catch (err: unknown) {
    toast.add({
      title: 'Failed to send message',
      description: (err as { data?: { statusMessage?: string, message?: string } })?.data?.statusMessage || (err as { data?: { message?: string } })?.data?.message || 'Please check your message and try again.',
      icon: 'i-lucide-alert-circle',
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}

const quickTopics = [
  { label: 'Track my order or payment status', icon: 'i-lucide-receipt', action: 'chat' as const },
  { label: 'Help accessing my digital downloads', icon: 'i-lucide-download', action: 'chat' as const },
  { label: 'Ask about T-J Tech products & services', icon: 'i-lucide-package', action: 'chat' as const },
  { label: 'Technical or deployment assistance', icon: 'i-lucide-wrench', action: 'chat' as const },
  { label: 'Send a direct message to Support', icon: 'i-lucide-mail', action: 'message' as const }
]

function handleQuickTopic(topic: { label: string, action: 'chat' | 'message' }) {
  if (topic.action === 'message') {
    activeTab.value = 'in_app_message'
    return
  }
  void createSupportChat(topic.label)
}
</script>

<template>
  <UDashboardPanel
    id="home"
    class="min-h-0"
    :ui="{ body: 'p-0 sm:p-0' }"
  >
    <template #header>
      <Navbar>
        <template #title>
          <div class="flex items-center gap-2">
            <UIcon
              name="i-lucide-headphones"
              class="size-4 text-primary"
            />
            <span class="text-sm font-semibold text-highlighted">T-J Tech Support</span>
          </div>
        </template>
      </Navbar>
    </template>

    <template #body>
      <div
        ref="dropzoneRef"
        class="flex flex-1"
      >
        <DragDropOverlay :show="dragging" />

        <UContainer class="flex-1 flex flex-col justify-center gap-5 sm:gap-6 py-10 max-w-3xl">
          <div class="space-y-2">
            <div class="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <UIcon
                name="i-lucide-shield-check"
                class="size-3.5"
              />
              <span>Customer Support Desk</span>
            </div>
            <h1 class="text-3xl sm:text-4xl text-highlighted font-bold">
              {{ greeting }}
            </h1>
            <p class="text-sm sm:text-base text-muted">
              Chat directly with T-J Technologies Support for quick answers, or send an in-app message to our team.
            </p>
          </div>

          <div class="inline-flex p-1 rounded-lg bg-elevated/70 border border-default w-fit gap-1">
            <UButton
              label="Support Chat"
              icon="i-lucide-message-square-text"
              size="sm"
              :color="activeTab === 'support_chat' ? 'primary' : 'neutral'"
              :variant="activeTab === 'support_chat' ? 'solid' : 'ghost'"
              @click="activeTab = 'support_chat'"
            />
            <UButton
              label="Message Support Team"
              icon="i-lucide-mail"
              size="sm"
              :color="activeTab === 'in_app_message' ? 'primary' : 'neutral'"
              :variant="activeTab === 'in_app_message' ? 'solid' : 'ghost'"
              @click="activeTab = 'in_app_message'"
            />
          </div>

          <template v-if="activeTab === 'support_chat'">
            <UChatPrompt
              v-model="input"
              placeholder="How can our support team help you today?"
              :disabled="uploading || loading"
              class="[view-transition-name:chat-prompt]"
              variant="subtle"
              :ui="{ base: 'px-1.5' }"
              @submit="onSubmitPrompt"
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
                <div class="flex items-center gap-2">
                  <ChatFileUploadButton :open="open" />
                  <UButton
                    label="Message a specialist instead"
                    icon="i-lucide-user-round-check"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    @click="activeTab = 'in_app_message'"
                  />
                </div>

                <UChatPromptSubmit
                  status="ready"
                  :loading="loading"
                  :disabled="uploading || loading || !input.trim()"
                  color="primary"
                  size="sm"
                />
              </template>
            </UChatPrompt>

            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="topic in quickTopics"
                :key="topic.label"
                :icon="topic.icon"
                :label="topic.label"
                size="sm"
                color="neutral"
                variant="outline"
                class="rounded-full"
                :disabled="loading"
                @click="handleQuickTopic(topic)"
              />
            </div>
          </template>

          <UCard
            v-else
            variant="subtle"
            class="w-full"
          >
            <form
              class="space-y-4"
              @submit.prevent="submitDirectMessage"
            >
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <UFormField label="Your Name">
                  <UInput
                    v-model="directForm.name"
                    placeholder="Your name"
                    class="w-full"
                  />
                </UFormField>

                <UFormField label="Email Address">
                  <UInput
                    v-model="directForm.email"
                    type="email"
                    placeholder="you@company.com"
                    class="w-full"
                  />
                </UFormField>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <UFormField label="Department / Topic">
                  <USelect
                    v-model="directForm.category"
                    :items="categoryOptions"
                    class="w-full"
                  />
                </UFormField>

                <UFormField label="Subject">
                  <UInput
                    v-model="directForm.subject"
                    placeholder="Brief summary of your request"
                    class="w-full"
                  />
                </UFormField>
              </div>

              <UFormField
                label="Message"
                required
              >
                <UTextarea
                  v-model="directForm.message"
                  :rows="5"
                  placeholder="Share order reference, account email, or technical details..."
                  required
                  class="w-full"
                />
              </UFormField>

              <div class="flex items-center justify-between gap-3 pt-1">
                <span class="text-xs text-muted">
                  Messages appear in your conversation list and are monitored by our support team.
                </span>
                <UButton
                  type="submit"
                  label="Send Message"
                  icon="i-lucide-send"
                  color="primary"
                  :loading="loading"
                  :disabled="!directForm.message.trim()"
                />
              </div>
            </form>
          </UCard>
        </UContainer>
      </div>
    </template>
  </UDashboardPanel>
</template>

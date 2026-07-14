<script setup lang="ts">
import { ref, computed, watch, nextTick } from "vue";
import { Chat } from "@ai-sdk/vue";
import { DefaultChatTransport } from "ai";
import type { UIMessage } from "ai";

definePageMeta({
  layout: "chat",
});

const route = useRoute();
const toast = useToast();
const { model } = useModels();
const { getToken, headerName } = useSanctumToken();
const config = useRuntimeConfig();

// Extract CSRF token for protected requests
const xsrfCookie = useCookie('XSRF-TOKEN');

// Fetch initial chat data
const { data, pending } = await useAsyncData(
  `chat-${route.params.id}`,
  () => $fetch(`${config.public.apiBaseUrl}/chats/${route.params.id}`, {
    headers: {
      'Accept': 'application/json',
      [headerName]: getToken() 
    },
    credentials: "include"
  }),
  { server: false, lazy: false }
);

const isOwner = computed(() => data.value?.isOwner ?? false);
const visibility = ref<"public" | "private">(data.value?.visibility ?? "private");
const title = ref<string | null>(data.value?.title ?? null);

watch(() => data.value?.title, (next) => {
  title.value = next ?? null;
});

const {
  dropzoneRef, dragging, open, files, uploading, uploadedFiles, removeFile, clearFiles,
} = useFileUploadWithStatus(route.params.id as string);

const { data: votes } = await useAsyncData(
  `votes-${route.params.id}`,
  () => $fetch(`${config.public.apiBaseUrl}/chats/${route.params.id}/votes`, {
    headers: { [headerName]: getToken() },
    credentials: "include"
  }),
  { server: false, immediate: isOwner.value }
);

const input = ref("");

// Reactive state for UI rendering
const activeMessages = ref<UIMessage[]>([]);
const activeStatus = ref('ready');

const chat = new Chat({
  id: route.params.id as string,
  messages: [],
  transport: new DefaultChatTransport({
    api: `${config.public.apiBaseUrl}/chats/${route.params.id}`,
    headers: { [headerName]: getToken() },
    credentials: "include", 
    body: { model: model.value },
  })
});

function syncToSDK() {
  chat.messages.splice(0, chat.messages.length, ...activeMessages.value);
}

// =========================================================================
// THE STREAMING ENGINE (Extracted for Auto-Ignition)
// =========================================================================
async function triggerStream() {
  if (uploading.value) return;
  
  activeStatus.value = 'streaming';
  let assistantBoxCreated = false;
  syncToSDK();

  try {
    const response = await fetch(`${config.public.apiBaseUrl}/chats/${data.value!.id}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        'X-XSRF-TOKEN': xsrfCookie.value || '',
        [headerName]: getToken()
      },
      body: JSON.stringify({
        model: model.value,
        messages: activeMessages.value.map(m => ({
          role: m.role,
          content: m.content || (m.parts && m.parts.length > 0 ? m.parts[0].text : '')
        }))
      })
    });

    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
    if (!response.body) throw new Error("No network stream detected");

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || "";

      let newText = "";
      for (const line of lines) {
        if (line.startsWith('0:')) {
          try {
            newText += JSON.parse(line.substring(2));
          } catch (e) {}
        }
      }

      if (newText) {
        if (!assistantBoxCreated) {
          activeMessages.value.push({
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: '',
            parts: [{ type: 'text', text: '' }]
          });
          assistantBoxCreated = true;
        }

        const lastIndex = activeMessages.value.length - 1;
        activeMessages.value[lastIndex].content += newText;
        if (activeMessages.value[lastIndex].parts && activeMessages.value[lastIndex].parts.length > 0) {
            activeMessages.value[lastIndex].parts[0].text += newText;
        }
        
        activeMessages.value = [...activeMessages.value];
        syncToSDK();
      }
    }
  } catch (error) {
    console.error("Stream failed:", error);
    toast.add({ description: "Connection stream lost.", icon: "i-lucide-alert-circle", color: "error" });
  } finally {
    activeStatus.value = 'ready';
    syncToSDK();
    try {
      const freshChat = await $fetch(`${config.public.apiBaseUrl}/chats/${data.value!.id}`, {
        headers: { 'Accept': 'application/json', [headerName]: getToken() },
        credentials: "include"
      });

      if (freshChat && freshChat.messages) {
        // As long as the message counts match, quietly swap the temporary JS IDs 
        // for the permanent database UUIDs in place.
        if (freshChat.messages.length === activeMessages.value.length) {
          for (let i = 0; i < activeMessages.value.length; i++) {
            activeMessages.value[i].id = freshChat.messages[i].id;
          }
          syncToSDK(); // Push the real UUIDs back into the AI SDK
        }
      }
    } catch (syncError) {
      console.error("Background ID sync failed", syncError);
    }
    
    // FIXED: If this was a new chat, the backend just generated a title. 
    // We must refresh the correct sidebar cache and pull the new title.
    if (!title.value || title.value === 'New Chat' || title.value === '') {
      await refreshNuxtData("user-chats-sidebar");
      
      const updatedChat = await $fetch(`${config.public.apiBaseUrl}/chats/${data.value!.id}`, {
        headers: { 'Accept': 'application/json', [headerName]: getToken() },
        credentials: "include"
      });
      
      if (updatedChat && updatedChat.title) {
        title.value = updatedChat.title;
      }
    }
  }
}

// Hydrate state on initial load
watch(data, async (newData) => {
  if (newData?.messages) {
    activeMessages.value = [...newData.messages]; 
    syncToSDK();

    // AUTO-IGNITION FIX: If the chat is brand new (only 1 user message, 0 AI responses),
    // automatically trigger the AI stream without the user having to do anything!
    if (activeMessages.value.length === 1 && activeMessages.value[0].role === 'user') {
      await nextTick();
      await triggerStream();
    }
  }
}, { immediate: true });

// --- TITLE EDIT LOGIC ---
async function updateTitle(newTitle: string) {
  title.value = newTitle;
  try {
    let freshToken = '';
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(new RegExp('(^| )XSRF-TOKEN=([^;]+)'));
      if (match) freshToken = decodeURIComponent(match[2]);
    }

    await $fetch(`${config.public.apiBaseUrl}/chats/${data.value!.id}/title`, {
      method: "PATCH", 
      headers: { 
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-XSRF-TOKEN': freshToken, 
        [headerName]: getToken() 
      },
      credentials: "include",
      body: { title: newTitle }
    });
    
    // FIXED: Target the exact sidebar cache key
    await refreshNuxtData("user-chats-sidebar"); 
  } catch (error) {
    toast.add({ description: "Failed to save chat name.", icon: "i-lucide-alert-circle", color: "error" });
  }
}

// Primary stream handler for subsequent messages
async function handleSubmit(e: Event) {
  e.preventDefault();
  if (!input.value.trim() || uploading.value) return;

  const textToSend = input.value;
  input.value = "";
  clearFiles();

  activeMessages.value.push({
    id: Date.now().toString(),
    role: 'user',
    content: textToSend,
    parts: [{ type: 'text', text: textToSend }] 
  });

  await triggerStream();
}

const editingMessageId = ref<string | null>(null);

function startEdit(message: UIMessage) {
  if (editingMessageId.value) return;
  editingMessageId.value = message.id;
}

// Edit handler with backend synchronization
async function saveEdit(message: UIMessage, text: string) {
  try {
    await $fetch(`${config.public.apiBaseUrl}/chats/${data.value!.id}/messages`, {
      method: "DELETE",
      headers: { 
        'X-XSRF-TOKEN': xsrfCookie.value || '',
        [headerName]: getToken(),
        'Content-Type': 'application/json'
      },
      credentials: "include",
      body: JSON.stringify({ messageId: message.id, type: "edit" }),
    });
    
    editingMessageId.value = null;

    const messageIndex = activeMessages.value.findIndex((m) => m.id === message.id);
    if (messageIndex !== -1) {
      activeMessages.value.splice(messageIndex);
    }
    
    activeMessages.value.push({
      id: Date.now().toString(),
      role: 'user',
      content: text,
      parts: [{ type: 'text', text: text }] 
    });

    syncToSDK();
    await triggerStream();
  } catch {
    toast.add({ description: "Failed to save edit.", icon: "i-lucide-alert-circle", color: "error" });
  }
}

// Regenerate handler with backend synchronization
async function regenerateMessage(message: UIMessage) {
  try {
    await $fetch(`${config.public.apiBaseUrl}/chats/${data.value!.id}/messages`, {
      method: "DELETE",
      headers: { 
        'X-XSRF-TOKEN': xsrfCookie.value || '',
        [headerName]: getToken(),
        'Content-Type': 'application/json'
      },
      credentials: "include",
      body: JSON.stringify({ messageId: message.id, type: "regenerate" }),
    });
    
    const messageIndex = activeMessages.value.findIndex((m) => m.id === message.id);
    if (messageIndex !== -1) {
       for (let i = messageIndex - 1; i >= 0; i--) {
           if (activeMessages.value[i].role === 'user') {
               activeMessages.value.splice(i + 1); 
               syncToSDK();
               await triggerStream();
               break;
           }
       }
    }
  } catch {
    toast.add({ description: "Failed to regenerate.", icon: "i-lucide-alert-circle", color: "error" });
  }
}

function getVote(messageId: string) {
  const vote = votes.value?.find((v) => v.messageId === messageId);
  if (!vote) return null;
  return !!vote.isUpvoted;
}

// Voting handler
async function vote(message: UIMessage, isUpvoted: boolean) {
  const snapshot = (votes.value ?? []).map((v) => ({ ...v }));
  const toggling = getVote(message.id) === isUpvoted;
  const next = toggling ? null : isUpvoted;

  votes.value = next === null
    ? (votes.value ?? []).filter((v) => v.messageId !== message.id)
    : [...(votes.value ?? []).filter((v) => v.messageId !== message.id), { chatId: data.value!.id, messageId: message.id, isUpvoted: next }];

  try {
    await $fetch(`${config.public.apiBaseUrl}/chats/${data.value!.id}/votes`, {
      method: "POST",
      headers: { 
        'X-XSRF-TOKEN': xsrfCookie.value || '',
        [headerName]: getToken(),
        'Content-Type': 'application/json'
      },
      credentials: "include",
      body: JSON.stringify(next === null ? { messageId: message.id } : { messageId: message.id, isUpvoted: next }),
    });
  } catch {
    votes.value = snapshot;
    toast.add({ description: "Failed to save vote", icon: "i-lucide-alert-circle", color: "error" });
  }
}
</script>

<template>
  <ClientOnly>
    <template #fallback>
      <UContainer class="flex-1 flex flex-col justify-center items-center h-full pt-20">
        <UIcon name="i-lucide-loader-2" class="w-8 h-8 animate-spin text-gray-400" />
        <p class="mt-4 text-sm text-gray-500">Loading chat securely...</p>
      </UContainer>
    </template>

    <UContainer v-if="pending" class="flex-1 flex flex-col justify-center items-center h-full pt-20">
      <UIcon name="i-lucide-loader-2" class="w-8 h-8 animate-spin text-gray-400" />
      <p class="mt-4 text-sm text-gray-500">Loading chat securely...</p>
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
            <ChatTitle :chat-id="data!.id" :title="title" :is-owner="isOwner" @update:title="updateTitle" />
          </template>
          <ChatVisibility v-if="isOwner" :chat-id="data!.id" :visibility="visibility" @update:visibility="visibility = $event" />
        </Navbar>
      </template>

      <template #body>
        <div ref="dropzoneRef" class="flex flex-1 w-full">
          <DragDropOverlay v-if="isOwner" :show="dragging" />

          <UContainer class="flex-1 flex flex-col gap-4 sm:gap-6 w-full max-w-full">
            <UChatMessages
              should-auto-scroll
              :messages="activeMessages"
              :status="activeStatus"
              :spacing-offset="isOwner ? 160 : 0"
              class="pt-(--ui-header-height) pb-4 sm:pb-6 w-full"
            >
              <template #indicator>
                <div v-if="activeStatus === 'streaming' && activeMessages.length > 0 && activeMessages[activeMessages.length - 1].role === 'user'" 
                    class="flex items-center gap-1.5 py-2 px-4">
                  <div class="flex space-x-1">
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  </div>
                  <span class="text-sm text-gray-500">AI is thinking...</span>
                </div>
              </template>

              <template #files="{ message, parts }">
                <ChatFilePreview v-for="(part, index) in parts" :key="`${message.id}-${index}`" :name="getFileName(part.url)" :type="part.mediaType" :preview-url="part.url" size="3xl" />
              </template>

              <template #content="{ message }">
                <ChatMessageContent
                  v-if="message.parts && message.parts.length > 0"
                  :message="message"
                  :editing="isOwner && editingMessageId === message.id"
                  @save="saveEdit"
                  @cancel-edit="editingMessageId = null"
                />
                <div v-else class="prose dark:prose-invert break-words max-w-full">
                  {{ message.content }}
                </div>
              </template>

              <template v-if="isOwner" #actions="{ message }">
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
              :error="chat.error"
              :disabled="uploading"
              variant="subtle"
              class="sticky bottom-0 [view-transition-name:chat-prompt] rounded-b-none z-10 w-full"
              :ui="{ base: 'px-1.5' }"
              @submit="handleSubmit"
            >
              <template v-if="files.length > 0" #header>
                <ChatFiles :files="files" @remove="removeFile" />
              </template>

              <template #footer>
                <div class="flex items-center gap-1">
                  <ChatFileUploadButton :open="open" />
                  <ModelSelect />
                </div>
                <UChatPromptSubmit :status="activeStatus" :disabled="uploading" color="neutral" size="sm" @stop="activeStatus = 'ready'" />
              </template>
            </UChatPrompt>
          </UContainer>
        </div>
      </template>
    </UDashboardPanel>

    <UContainer v-else class="flex-1 flex flex-col gap-4 sm:gap-6 h-full justify-center">
      <UError :error="{ statusMessage: 'Chat not found or Unauthorized', statusCode: 404 }" class="min-h-full" />
    </UContainer>
  </ClientOnly>
</template>

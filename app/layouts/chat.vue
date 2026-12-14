<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { DropdownMenuItem } from '@nuxt/ui'

const config = useRuntimeConfig()
const { loggedIn, user, authStatus } = useUserSession()
const { renameChat, deleteChat } = useChatActions()
const { getSupportHeaders } = useSupportVisitor()

const sidebarOpen = ref(false)
const searchOpen = ref(false)

interface SidebarChatItem {
  id: string
  label: string
  to: string
  icon: string
  unread: boolean
  status: string
  createdAt: string
}

const mapRowsToSidebar = (rows: Array<Record<string, unknown>>): SidebarChatItem[] => {
  return rows.map(conv => ({
    id: String(conv.id || ''),
    label: String(conv.title || 'Support Request'),
    to: `/chat/chat/${String(conv.id || '')}`,
    icon: conv.channel === 'in_app_message' ? 'i-lucide-mail' : 'i-lucide-headphones',
    unread: Boolean(conv.unread_by_user),
    status: String(conv.status || 'open'),
    createdAt: String(conv.last_message_at || conv.created_at || new Date().toISOString())
  }))
}

const { data: chats, refresh: refreshChats } = await useAsyncData<SidebarChatItem[]>(
  'user-chats-sidebar',
  async () => {
    const raw = await $fetch<Array<Record<string, unknown>>>(`${config.public.apiBaseUrl}/v1/support/conversations`, {
      headers: getSupportHeaders(),
      credentials: 'include'
    }).catch(() => [])

    if (!Array.isArray(raw)) return []
    return mapRowsToSidebar(raw)
  },
  {
    server: false,
    lazy: true,
    default: () => [],
    getCachedData: () => undefined
  }
)

onMounted(() => {
  void refreshChats()
})

watch([loggedIn, authStatus, () => user.value?.id, () => user.value?.email], () => {
  void refreshChats()
  sidebarOpen.value = false
})

const { groups } = useChats(chats)

const items = computed(() =>
  groups.value?.flatMap((group) => {
    return [
      {
        label: group.label,
        type: 'label' as const
      },
      ...group.items.map(item => ({
        ...item,
        slot: 'chat' as const,
        class: item.label === 'Support Request' ? 'text-muted' : ''
      }))
    ]
  })
)

function getChatActions(item: {
  id: string
  label: string
}): DropdownMenuItem[][] {
  return [
    [
      {
        label: 'Rename',
        icon: 'i-lucide-pencil',
        onSelect: () =>
          renameChat(item.id, item.label === 'Support Request' ? '' : item.label)
      }
    ],
    [
      {
        label: 'Delete',
        icon: 'i-lucide-trash',
        color: 'error' as const,
        onSelect: () => deleteChat(item.id)
      }
    ]
  ]
}

defineShortcuts({
  meta_o: () => {
    navigateTo('/chat')
  }
})
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="sidebarOpen"
      :min-size="12"
      collapsible
      resizable
      :menu="{ inset: true }"
      class="border-r-0 py-4 dark:[--ui-bg-elevated:var(--ui-color-neutral-900)]"
    >
      <template #header="{ collapsed }">
        <NuxtLink
          v-if="!collapsed"
          to="/"
          class="flex items-center gap-2"
        >
          <Logo class="h-7 w-auto shrink-0" />
          <span class="text-lg font-bold text-highlighted">Support</span>
        </NuxtLink>

        <UDashboardSidebarCollapse class="ms-auto" />
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :items="[
            {
              label: 'New conversation',
              to: '/chat',
              kbds: ['meta', 'o'],
              icon: 'i-lucide-circle-plus'
            },
            {
              label: 'Search conversations',
              icon: 'i-lucide-search',
              kbds: ['meta', 'k'],
              onSelect: () => {
                searchOpen = true
              }
            }
          ]"
          :collapsed="collapsed"
          orientation="vertical"
        >
          <template #item-trailing="{ item }">
            <div
              v-if="item.kbds?.length"
              class="flex items-center gap-px opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <UKbd
                v-for="kbd in item.kbds"
                :key="kbd"
                :value="kbd"
                size="sm"
                variant="soft"
                class="bg-accented/50"
              />
            </div>
          </template>
        </UNavigationMenu>

        <UNavigationMenu
          v-if="!collapsed"
          :items="items"
          :collapsed="collapsed"
          orientation="vertical"
          :ui="{
            link: 'overflow-hidden pr-7.5',
            linkTrailing:
              'translate-x-full group-hover:translate-x-0 group-has-data-[state=open]:translate-x-0 transition-transform ms-0 absolute inset-e-px'
          }"
        >
          <template #chat-trailing="{ item }">
            <UDropdownMenu
              :items="getChatActions(item as { id: string, label: string })"
              :content="{ align: 'end' }"
            >
              <UButton
                as="div"
                icon="i-lucide-ellipsis"
                color="neutral"
                variant="link"
                size="sm"
                class="rounded-[5px] hover:bg-accented/50 focus-visible:bg-accented/50 data-[state=open]:bg-accented/50"
                aria-label="Conversation actions"
                tabindex="-1"
                @click.stop.prevent
              />
            </UDropdownMenu>
          </template>
        </UNavigationMenu>
      </template>

      <template #footer="{ collapsed }">
        <ChatUserMenu
          v-if="loggedIn"
          :collapsed="collapsed"
        />
        <UButton
          v-else
          :label="collapsed ? '' : 'Sign in to account'"
          icon="i-lucide-log-in"
          color="neutral"
          variant="ghost"
          class="w-full"
          to="/login?redirect=/chat"
        />
      </template>
    </UDashboardSidebar>

    <UDashboardSearch
      v-model:open="searchOpen"
      placeholder="Search conversations..."
      :groups="[
        {
          id: 'links',
          items: [
            {
              label: 'New conversation',
              to: '/chat',
              icon: 'i-lucide-circle-plus',
              kbds: ['meta', 'o']
            }
          ]
        },
        ...groups
      ]"
    />

    <div
      class="flex-1 flex m-4 lg:ml-0 rounded-lg ring ring-default bg-default/75 shadow min-w-0 overflow-hidden"
    >
      <slot />
    </div>
  </UDashboardGroup>
</template>

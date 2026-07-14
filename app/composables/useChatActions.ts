import { useRoute, useRuntimeConfig, useNuxtData, refreshNuxtData } from '#imports'
import { LazyModalConfirm, LazyModalRename } from '#components'

interface ChatListItem {
  id: string
  label: string
  to: string
  icon?: string
  createdAt: string | Date
}

export function useChatActions() {
  const route = useRoute()
  const toast = useToast()
  const overlay = useOverlay()
  const config = useRuntimeConfig()
  const { getToken, headerName } = useSanctumToken()

  function getFreshCsrfToken() {
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(new RegExp('(^| )XSRF-TOKEN=([^;]+)'))
      return match ? decodeURIComponent(match[2]) : ''
    }
    return ''
  }

  const renameModal = overlay.create(LazyModalRename)
  const deleteModal = overlay.create(LazyModalConfirm, {
    props: {
      title: 'Delete chat',
      description: 'Are you sure you want to delete this chat? This cannot be undone.',
      color: 'error'
    }
  })

  async function renameChat(id: string, currentTitle?: string | null): Promise<string | null> {
    const instance = renameModal.open({ title: currentTitle ?? '' })
    const result = await instance.result

    if (!result || result === currentTitle) return null

    try {
      await $fetch(`${config.public.apiBaseUrl}/chats/${id}/title`, {
        method: 'PATCH',
        headers: {
          'Accept': 'application/json',
          'X-XSRF-TOKEN': getFreshCsrfToken(),
          [headerName]: getToken() || ''
        },
        credentials: 'include',
        body: { title: result }
      })

      const chatsCache = useNuxtData<ChatListItem[]>('user-chats-sidebar')
      if (chatsCache.data.value) {
        chatsCache.data.value = chatsCache.data.value.map(c =>
          c.id === id ? { ...c, label: result } : c
        )
      } else {
        await refreshNuxtData('user-chats-sidebar')
      }

      const chatCache = useNuxtData<{ title: string | null }>(`chat-${id}`)
      if (chatCache.data.value) {
        chatCache.data.value = { ...chatCache.data.value, title: result }
      }

      return result
    } catch {
      toast.add({
        description: 'Failed to rename chat',
        icon: 'i-lucide-alert-circle',
        color: 'error'
      })

      return null
    }
  }

  async function deleteChat(id: string): Promise<boolean> {
    const instance = deleteModal.open()
    const result = await instance.result

    if (!result) return false

    try {
      await $fetch(`${config.public.apiBaseUrl}/chats/${id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'X-XSRF-TOKEN': getFreshCsrfToken(),
          [headerName]: getToken() || ''
        },
        credentials: 'include'
      })

      toast.add({
        title: 'Chat deleted',
        description: 'Your chat has been deleted',
        icon: 'i-lucide-trash'
      })

      const chatsCache = useNuxtData<ChatListItem[]>('user-chats-sidebar')
      if (chatsCache.data.value) {
        chatsCache.data.value = chatsCache.data.value.filter(c => c.id !== id)
      } else {
        await refreshNuxtData('user-chats-sidebar')
      }

      if (route.params.id === id) {
        navigateTo('/')
      }

      return true
    } catch {
      toast.add({
        description: 'Failed to delete chat',
        icon: 'i-lucide-alert-circle',
        color: 'error'
      })

      return false
    }
  }

  return {
    renameChat,
    deleteChat
  }
}
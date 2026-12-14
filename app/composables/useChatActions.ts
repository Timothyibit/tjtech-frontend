import { useRoute, useNuxtData, refreshNuxtData } from '#imports'
import { LazyModalConfirm, LazyModalRename } from '#components'

interface ChatListItem {
  id: string
  label: string
  to: string
  icon?: string
  createdAt: string | Date
}

export function useChatActions() {
  const config = useRuntimeConfig()
  const route = useRoute()
  const toast = useToast()
  const overlay = useOverlay()
  const { getSupportHeaders } = useSupportVisitor()

  const renameModal = overlay.create(LazyModalRename)
  const deleteModal = overlay.create(LazyModalConfirm, {
    props: {
      title: 'Delete conversation',
      description: 'Are you sure you want to delete this support conversation? This cannot be undone.',
      color: 'error'
    }
  })

  async function renameChat(id: string, currentTitle?: string | null): Promise<string | null> {
    const instance = renameModal.open({ title: currentTitle ?? '' })
    const result = await instance.result

    if (!result || result === currentTitle) return null

    try {
      await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${id}`, {
        method: 'PATCH',
        headers: getSupportHeaders(),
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
        description: 'Failed to rename conversation',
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
      await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/${id}`, {
        method: 'DELETE',
        headers: getSupportHeaders(),
        credentials: 'include'
      })

      toast.add({
        title: 'Conversation deleted',
        description: 'Your support conversation has been removed.',
        icon: 'i-lucide-trash'
      })

      const chatsCache = useNuxtData<ChatListItem[]>('user-chats-sidebar')
      if (chatsCache.data.value) {
        chatsCache.data.value = chatsCache.data.value.filter(c => c.id !== id)
      } else {
        await refreshNuxtData('user-chats-sidebar')
      }

      if (route.params.id === id) {
        navigateTo('/chat')
      }

      return true
    } catch {
      toast.add({
        description: 'Failed to delete conversation',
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

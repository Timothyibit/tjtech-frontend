import { ref } from 'vue'
import { createSharedComposable } from '@vueuse/core'

const _useAdminSidebar = () => {
  const isOpen = ref(false)

  const toggle = () => {
    isOpen.value = !isOpen.value
  }

  const open = () => {
    isOpen.value = true
  }

  const close = () => {
    isOpen.value = false
  }

  return {
    isOpen,
    toggle,
    open,
    close
  }
}

export const useAdminSidebar = createSharedComposable(_useAdminSidebar)

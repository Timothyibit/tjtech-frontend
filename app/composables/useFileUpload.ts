import { ref, computed, onUnmounted } from 'vue'
import { useToast, useRuntimeConfig, useCsrf, useFileUpload, useCookie } from '#imports'

interface BlobResult {
  pathname: string
  url?: string
  contentType?: string
  size: number
}

// We still need this to show the image preview in the UI before it finishes uploading
function createObjectUrl(file: File): string {
  return URL.createObjectURL(file)
}

export function useFileUploadWithStatus(chatId: string) {
  const files = ref<FileWithStatus[]>([])
  const toast = useToast()
  const { loggedIn } = useUserSession()
  const config = useRuntimeConfig() // Bridge to Laravel

  const { csrf, headerName } = useCsrf()
  
  // 1. Grab the authentication token to send to Laravel
  const token = useCookie('auth_token')

  async function uploadFiles(newFiles: File[]) {
    if (!loggedIn.value) {
      return
    }

    const filesWithStatus: FileWithStatus[] = newFiles.map(file => ({
      file,
      id: crypto.randomUUID(),
      previewUrl: createObjectUrl(file),
      status: 'uploading' as const
    }))

    files.value = [...files.value, ...filesWithStatus]

    const uploadPromises = filesWithStatus.map(async (fileWithStatus) => {
      const index = files.value.findIndex(f => f.id === fileWithStatus.id)
      if (index === -1) return

      try {
        const formData = new FormData()
        formData.append('files', fileWithStatus.file) 

        const result = await $fetch<BlobResult>(`${config.public.apiBaseUrl}/upload/${chatId}`, {
          method: 'POST',
          // 2. Inject the proper Authorization and Accept headers
          headers: { 
            [headerName]: csrf.value,
            'Accept': 'application/json',
            ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {})
          }, 
          body: formData,
          credentials: 'include' 
        })

        if (!result || !result.url) {
          throw new Error('Upload failed')
        }

        files.value[index] = {
          ...files.value[index]!,
          status: 'uploaded',
          uploadedUrl: result.url,
          uploadedPathname: result.pathname
        }
      } catch (error) {
        const errorMessage = (error as { data?: { message?: string } }).data?.message
          || (error as Error).message
          || 'Upload failed'
        
        toast.add({
          title: 'Upload failed',
          description: errorMessage,
          icon: 'i-lucide-alert-circle',
          color: 'error'
        })
        
        files.value[index] = {
          ...files.value[index]!,
          status: 'error',
          error: errorMessage
        }
      }
    })

    await Promise.allSettled(uploadPromises)
  }

  const { dropzoneRef, isDragging, open } = useFileUpload({
    accept: FILE_UPLOAD_CONFIG.acceptPattern, // Ensure this config is globally available or imported
    multiple: true,
    onUpdate: uploadFiles
  })

  const uploading = computed(() =>
    files.value.some(f => f.status === 'uploading')
  )

  const uploadedFiles = computed(() =>
    files.value
      .filter(f => f.status === 'uploaded' && f.uploadedUrl)
      .map(f => ({
        type: 'file' as const,
        mediaType: f.file.type,
        url: f.uploadedUrl!
      }))
  )

  function removeFile(id: string) {
    const file = files.value.find(f => f.id === id)
    if (!file) return

    URL.revokeObjectURL(file.previewUrl)
    files.value = files.value.filter(f => f.id !== id)

    if (file.status === 'uploaded' && file.uploadedPathname) {
      $fetch(`${config.public.apiBaseUrl}/upload?pathname=${encodeURIComponent(file.uploadedPathname)}`, {
        method: 'DELETE',
        // 3. Ensure the delete request also sends the token
        headers: { 
          [headerName]: csrf.value,
          'Accept': 'application/json',
          ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {})
        },
        credentials: 'include'
      }).catch((error) => {
        console.error('Failed to delete file from backend:', error)
      })
    }
  }

  function clearFiles() {
    if (files.value.length === 0) return
    files.value.forEach(fileWithStatus => URL.revokeObjectURL(fileWithStatus.previewUrl))
    files.value = []
  }

  onUnmounted(() => {
    clearFiles()
  })

  return {
    dropzoneRef,
    dragging: isDragging,
    open,
    files,
    uploading,
    uploadedFiles,
    addFiles: uploadFiles,
    removeFile,
    clearFiles
  }
}
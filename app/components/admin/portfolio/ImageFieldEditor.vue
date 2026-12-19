<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string
  label?: string
  placeholder?: string
  folder?: string
  fit?: 'cover' | 'contain'
  showFitToggle?: boolean
  compact?: boolean
}>(), {
  label: 'Image',
  placeholder: '/assets/... or https://...',
  folder: 'general',
  fit: 'cover',
  showFitToggle: false,
  compact: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:fit': [value: 'cover' | 'contain']
}>()

const { uploadPortfolioImage } = usePortfolioData()
const toast = useToast()

const fileInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)

function triggerFilePick() {
  fileInput.value?.click()
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  uploading.value = true
  try {
    const url = await uploadPortfolioImage(file, props.folder)
    emit('update:modelValue', url)
    toast.add({
      title: 'Image uploaded',
      description: 'Your image is ready. Save this section to publish changes.',
      color: 'success'
    })
  } catch (err: unknown) {
    const message = (err as { data?: { message?: string }, message?: string })?.data?.message
      || (err as Error)?.message
      || 'Could not upload image. Please check file type and size (max 10MB).'
    toast.add({
      title: 'Upload failed',
      description: message,
      color: 'error'
    })
  } finally {
    uploading.value = false
    input.value = ''
  }
}
</script>

<template>
  <div class="space-y-2">
    <div
      v-if="label"
      class="flex items-center justify-between gap-2"
    >
      <label class="text-xs font-medium text-highlighted">
        {{ label }}
      </label>
      <div
        v-if="showFitToggle"
        class="flex items-center gap-1 text-[11px]"
      >
        <button
          type="button"
          class="px-2 py-0.5 rounded border cursor-pointer transition-colors"
          :class="fit === 'cover' ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-default text-muted hover:text-highlighted'"
          @click="emit('update:fit', 'cover')"
        >
          Fill (Cover)
        </button>
        <button
          type="button"
          class="px-2 py-0.5 rounded border cursor-pointer transition-colors"
          :class="fit === 'contain' ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-default text-muted hover:text-highlighted'"
          @click="emit('update:fit', 'contain')"
        >
          Fit (Contain)
        </button>
      </div>
    </div>

    <div
      class="flex gap-3 items-start"
      :class="compact ? 'flex-row' : 'flex-col sm:flex-row'"
    >
      <div
        class="shrink-0 rounded-lg overflow-hidden border border-default flex items-center justify-center"
        :class="[
          compact ? 'size-14' : 'w-full sm:w-28 aspect-[16/10]',
          fit === 'contain' ? 'bg-[#262626]' : 'bg-elevated'
        ]"
      >
        <img
          v-if="modelValue"
          :src="modelValue"
          :alt="label"
          class="w-full h-full"
          :class="fit === 'contain' ? 'object-contain p-1' : 'object-cover object-top'"
        >
        <UIcon
          v-else
          name="i-lucide-image"
          class="size-5 text-muted"
        />
      </div>

      <div class="flex-1 min-w-0 w-full space-y-2">
        <UInput
          :model-value="modelValue"
          :placeholder="placeholder"
          size="sm"
          class="w-full"
          @update:model-value="val => emit('update:modelValue', String(val ?? ''))"
        />

        <div class="flex flex-wrap items-center gap-2">
          <input
            ref="fileInput"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            class="hidden"
            @change="onFileSelected"
          >
          <UButton
            size="xs"
            color="neutral"
            variant="outline"
            icon="i-lucide-upload"
            :loading="uploading"
            label="Upload Image"
            @click="triggerFilePick"
          />
          <UButton
            v-if="modelValue"
            size="xs"
            color="error"
            variant="ghost"
            icon="i-lucide-x"
            label="Clear"
            @click="emit('update:modelValue', '')"
          />
        </div>
      </div>
    </div>
  </div>
</template>

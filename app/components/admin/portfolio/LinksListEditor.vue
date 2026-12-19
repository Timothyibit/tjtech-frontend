<script setup lang="ts">
import type { PortfolioLink } from '~/types/portfolio'

const props = withDefaults(defineProps<{
  modelValue: PortfolioLink[]
  title?: string
  showStyleFields?: boolean
  showAriaLabel?: boolean
  addLabel?: string
}>(), {
  title: 'Buttons & Links',
  showStyleFields: true,
  showAriaLabel: false,
  addLabel: 'Add Link'
})

const emit = defineEmits<{
  'update:modelValue': [value: PortfolioLink[]]
}>()

const colorOptions = [
  { label: 'Primary', value: 'primary' },
  { label: 'Neutral', value: 'neutral' },
  { label: 'Success', value: 'success' },
  { label: 'Warning', value: 'warning' },
  { label: 'Error', value: 'error' }
]

const variantOptions = [
  { label: 'Solid', value: 'solid' },
  { label: 'Subtle', value: 'subtle' },
  { label: 'Outline', value: 'outline' },
  { label: 'Soft', value: 'soft' },
  { label: 'Ghost', value: 'ghost' }
]

function clone(): PortfolioLink[] {
  return props.modelValue.map(item => ({ ...item }))
}

function addItem() {
  const next = clone()
  next.push({
    label: 'New Link',
    to: 'https://',
    target: '_blank',
    color: 'neutral',
    variant: 'outline',
    icon: 'i-lucide-arrow-up-right',
    ariaLabel: ''
  })
  emit('update:modelValue', next)
}

function updateItem(index: number, patch: Partial<PortfolioLink>) {
  const next = clone()
  next[index] = { ...next[index], ...patch } as PortfolioLink
  emit('update:modelValue', next)
}

function moveItem(index: number, delta: number) {
  const next = clone()
  const target = index + delta
  if (target < 0 || target >= next.length) return
  const [moved] = next.splice(index, 1)
  if (moved) {
    next.splice(target, 0, moved)
    emit('update:modelValue', next)
  }
}

function removeItem(index: number) {
  const next = clone()
  next.splice(index, 1)
  emit('update:modelValue', next)
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between gap-2">
      <h4 class="text-sm font-semibold text-highlighted">
        {{ title }}
      </h4>
      <UButton
        size="xs"
        color="primary"
        variant="soft"
        icon="i-lucide-plus"
        :label="addLabel"
        @click="addItem"
      />
    </div>

    <div
      v-if="modelValue.length === 0"
      class="text-xs text-muted border border-dashed border-default rounded-lg p-4 text-center"
    >
      No links added yet. Click "{{ addLabel }}" to create one.
    </div>

    <div
      v-for="(item, index) in modelValue"
      :key="index"
      class="p-3.5 rounded-lg border border-default bg-elevated/30 space-y-3"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-medium text-muted">
          #{{ index + 1 }} · {{ item.label || item.ariaLabel || 'Link' }}
        </span>
        <div class="flex items-center gap-1">
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            icon="i-lucide-arrow-up"
            :disabled="index === 0"
            @click="moveItem(index, -1)"
          />
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            icon="i-lucide-arrow-down"
            :disabled="index === modelValue.length - 1"
            @click="moveItem(index, 1)"
          />
          <UButton
            size="xs"
            color="error"
            variant="ghost"
            icon="i-lucide-trash-2"
            @click="removeItem(index)"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <UFormField label="Label">
          <UInput
            :model-value="item.label || ''"
            size="sm"
            placeholder="Button text"
            class="w-full"
            @update:model-value="val => updateItem(index, { label: String(val ?? '') })"
          />
        </UFormField>

        <UFormField label="Destination URL">
          <UInput
            :model-value="item.to"
            size="sm"
            placeholder="/portfolio/projects or https://..."
            class="w-full"
            @update:model-value="val => updateItem(index, { to: String(val ?? '') })"
          />
        </UFormField>

        <UFormField label="Icon Name">
          <UInput
            :model-value="item.icon || ''"
            size="sm"
            placeholder="i-lucide-mail or i-simple-icons-github"
            class="w-full"
            @update:model-value="val => updateItem(index, { icon: String(val ?? '') })"
          />
        </UFormField>

        <UFormField
          v-if="showStyleFields"
          label="Color"
        >
          <USelect
            :model-value="item.color || 'neutral'"
            :items="colorOptions"
            size="sm"
            class="w-full"
            @update:model-value="val => updateItem(index, { color: val as PortfolioLink['color'] })"
          />
        </UFormField>

        <UFormField
          v-if="showStyleFields"
          label="Style"
        >
          <USelect
            :model-value="item.variant || 'solid'"
            :items="variantOptions"
            size="sm"
            class="w-full"
            @update:model-value="val => updateItem(index, { variant: val as PortfolioLink['variant'] })"
          />
        </UFormField>

        <UFormField
          v-if="showAriaLabel"
          label="Accessible Label"
        >
          <UInput
            :model-value="item.ariaLabel || ''"
            size="sm"
            placeholder="Profile description"
            class="w-full"
            @update:model-value="val => updateItem(index, { ariaLabel: String(val ?? '') })"
          />
        </UFormField>

        <UFormField label="Open in New Tab">
          <div class="flex items-center h-8 gap-2">
            <USwitch
              :model-value="item.target === '_blank'"
              @update:model-value="val => updateItem(index, { target: val ? '_blank' : '' })"
            />
            <span class="text-xs text-muted">{{ item.target === '_blank' ? 'Yes' : 'Same tab' }}</span>
          </div>
        </UFormField>
      </div>
    </div>
  </div>
</template>

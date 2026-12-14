<script setup lang="ts">
import { format, isToday } from 'date-fns'
import type { Mail } from '~/types'
import { ref, watch } from 'vue'

const props = defineProps<{
  mails: Mail[]
}>()

const mailsRefs = ref<Record<string | number, Element | null>>({})

const selectedMail = defineModel<Mail | null>()

watch(selectedMail, () => {
  if (!selectedMail.value) {
    return
  }
  const el = mailsRefs.value[selectedMail.value.id]
  if (el) {
    el.scrollIntoView({ block: 'nearest' })
  }
})

defineShortcuts({
  arrowdown: () => {
    const index = props.mails.findIndex(
      (mail: Mail) => mail.id === selectedMail.value?.id
    )

    if (index === -1) {
      selectedMail.value = props.mails[0]
    } else if (index < props.mails.length - 1) {
      selectedMail.value = props.mails[index + 1]
    }
  },
  arrowup: () => {
    const index = props.mails.findIndex(
      (mail: Mail) => mail.id === selectedMail.value?.id
    )

    if (index === -1) {
      selectedMail.value = props.mails[props.mails.length - 1]
    } else if (index > 0) {
      selectedMail.value = props.mails[index - 1]
    }
  }
})

function statusBadge(status?: string) {
  switch (status) {
    case 'waiting_agent':
      return { label: 'Needs Agent', color: 'warning' as const }
    case 'replied':
      return { label: 'Replied', color: 'success' as const }
    case 'resolved':
      return { label: 'Resolved', color: 'neutral' as const }
    default:
      return { label: 'Open', color: 'primary' as const }
  }
}
</script>

<template>
  <div class="overflow-y-auto divide-y divide-default">
    <div
      v-for="mail in mails"
      :key="mail.id"
      :ref="(el) => { mailsRefs[mail.id] = el as Element | null }"
    >
      <div
        class="p-4 sm:px-5 text-sm cursor-pointer border-l-2 transition-colors space-y-1"
        :class="[
          mail.unread ? 'text-highlighted' : 'text-toned',
          selectedMail && selectedMail.id === mail.id
            ? 'border-primary bg-primary/10'
            : 'border-bg hover:border-primary hover:bg-primary/5'
        ]"
        @click="selectedMail = mail"
      >
        <div
          class="flex items-center justify-between gap-2"
          :class="[mail.unread && 'font-semibold']"
        >
          <div class="flex items-center gap-2 min-w-0">
            <span class="truncate">{{ mail.from.name }}</span>
            <UChip
              v-if="mail.unread"
              color="primary"
            />
          </div>

          <span class="text-xs text-muted shrink-0">{{
            isToday(new Date(mail.date))
              ? format(new Date(mail.date), 'HH:mm')
              : format(new Date(mail.date), 'dd MMM')
          }}</span>
        </div>

        <p
          class="truncate text-sm"
          :class="[mail.unread && 'font-semibold']"
        >
          {{ mail.subject }}
        </p>

        <p class="text-dimmed text-xs line-clamp-1">
          {{ mail.body }}
        </p>

        <div class="flex items-center gap-1.5 pt-1">
          <UBadge
            :color="statusBadge(mail.status).color"
            variant="subtle"
            size="xs"
          >
            {{ statusBadge(mail.status).label }}
          </UBadge>
          <UBadge
            :color="mail.channel === 'in_app_message' ? 'info' : 'neutral'"
            variant="outline"
            size="xs"
          >
            {{ mail.channel === 'in_app_message' ? 'In-App Message' : 'Support Chat' }}
          </UBadge>
        </div>
      </div>
    </div>
  </div>
</template>

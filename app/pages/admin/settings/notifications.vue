<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken } = useUserSession()

const state = reactive<{ [key: string]: boolean }>({
  email: true,
  desktop: true,
  sms: false,
  order_alerts: true,
  system_security: true,
  weekly_digest: false
})
const isSaving = ref(false)

function authHeaders(): Record<string, string> {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

onMounted(async () => {
  try {
    const res = await $fetch<{ preferences?: Record<string, boolean> }>(`${config.public.apiBaseUrl}/v1/admin/settings/notifications`, {
      headers: authHeaders(),
      credentials: 'include'
    })
    if (res?.preferences) {
      Object.assign(state, res.preferences)
    }
  } catch {
    // Keep defaults on error
  }
})

const sections = [{
  title: 'Notification Channels',
  description: 'Where should T-J Tech system alerts and customer inquiries be dispatched?',
  fields: [{
    name: 'email',
    label: 'Email Dispatch',
    description: 'Receive real-time notifications to your verified administrator email.'
  }, {
    name: 'desktop',
    label: 'Desktop Browser Push',
    description: 'Show in-app and browser popup notifications when active in the dashboard.'
  }, {
    name: 'sms',
    label: 'SMS / Urgent Alert',
    description: 'Send high-priority hardware alerts or payment issues via SMS.'
  }]
}, {
  title: 'Platform Events & Auditing',
  description: 'Configure automated notification triggers for store and system events.',
  fields: [{
    name: 'order_alerts',
    label: 'Orders & Payments',
    description: 'Immediate alert whenever a customer orders hardware or digital courses.'
  }, {
    name: 'system_security',
    label: 'Security & Access Audits',
    description: 'Alert when customer roles are promoted, demoted, or API credentials modified.'
  }, {
    name: 'weekly_digest',
    label: 'Executive Weekly Report',
    description: 'Receive a Monday morning digest summarizing sales, active users, and system uptime.'
  }]
}]

async function onChange(fieldName: string) {
  const isEnabled = Boolean(state[fieldName])
  isSaving.value = true
  try {
    const res = await $fetch<{ preferences?: Record<string, boolean> }>(`${config.public.apiBaseUrl}/v1/admin/settings/notifications`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: { [fieldName]: isEnabled }
    })
    if (res?.preferences) {
      Object.assign(state, res.preferences)
    }
    toast.add({
      title: 'Notification Preference Updated',
      description: `Preference for ${fieldName.replace(/_/g, ' ')} set to ${isEnabled ? 'ENABLED' : 'DISABLED'}.`,
      color: 'success',
      icon: 'i-lucide-check'
    })
  } catch (error: any) {
    state[fieldName] = !isEnabled
    toast.add({
      title: 'Update Failed',
      description: error?.response?._data?.message || error?.data?.message || 'Could not save notification preference.',
      color: 'error'
    })
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div v-for="(section, index) in sections" :key="index">
      <UPageCard
        :title="section.title"
        :description="section.description"
        variant="naked"
        class="mb-4"
      />

      <UPageCard variant="subtle" :ui="{ container: 'divide-y divide-default' }">
        <UFormField
          v-for="field in section.fields"
          :key="field.name"
          :name="field.name"
          :label="field.label"
          :description="field.description"
          class="flex items-center justify-between not-last:pb-4 gap-2"
        >
          <USwitch
            v-model="state[field.name]"
            @update:model-value="() => onChange(field.name)"
          />
        </UFormField>
      </UPageCard>
    </div>
  </div>
</template>

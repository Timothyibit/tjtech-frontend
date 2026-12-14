<script setup lang="ts">
import { ref, computed, h, resolveComponent, onMounted } from 'vue'
import type { TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { User } from '~/types'

definePageMeta({
  layout: "admin",
})

const UAvatar = resolveComponent('UAvatar')
const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const UDropdownMenu = resolveComponent('UDropdownMenu')
const UCheckbox = resolveComponent('UCheckbox')

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken } = useUserSession()
const table = useTemplateRef('table')

const authHeaders = () => {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

const columnVisibility = ref()
const rowSelection = ref({})
const pagination = ref({ pageIndex: 0, pageSize: 10 })

const data = ref<User[]>([])
const pending = ref(true)
const loadError = ref<string | null>(null)

const searchQuery = ref('')
const statusFilter = ref('all')

const availableStatuses = computed(() => {
  const uniqueStatuses = new Set(data.value.map(user => user.status).filter(Boolean))
  const dynamicOptions = Array.from(uniqueStatuses).map(status => ({
    label: upperFirst(status),
    value: status
  }))
  return [{ label: 'All', value: 'all' }, ...dynamicOptions]
})

const filteredData = computed(() => {
  return data.value.filter((user) => {
    const q = searchQuery.value.toLowerCase()
    const matchesSearch = !q ||
      (user.id && user.id.toString().includes(q)) ||
      (user.name && user.name.toLowerCase().includes(q)) ||
      (user.email && user.email.toLowerCase().includes(q)) ||
      (user.location && user.location.toLowerCase().includes(q))

    const matchesStatus = statusFilter.value === 'all' || user.status === statusFilter.value

    return matchesSearch && matchesStatus
  })
})

const refresh = async () => {
  pending.value = true
  loadError.value = null
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers`, {
      headers: authHeaders(),
      credentials: 'include'
    })
    data.value = Array.isArray(res) ? res : (res?.data || [])
  } catch (error: any) {
    loadError.value = error?.response?._data?.message || error?.message || 'Unable to load customers from backend API.'
    data.value = []
  } finally {
    pending.value = false
  }
}

onMounted(() => {
  refresh()
})

const isSingleDeleteOpen = ref(false)
const customerIdToDelete = ref<number | null>(null)
const isBulkConfirmOpen = ref(false)
const pendingBulkAction = ref<'promote' | 'demote' | 'activate' | 'suspend' | null>(null)
const isActionRunning = ref(false)

const updateUserRole = async (id: number, newRole: string) => {
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/role`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: { role: newRole }
    })
    const target = data.value.find(u => u.id === id)
    if (target) (target as any).role = newRole
    toast.add({ title: 'Role Updated', description: `User role changed to ${newRole.toUpperCase()}.`, color: 'success' })
  } catch (error: any) {
    toast.add({
      title: 'Update Failed',
      description: error?.response?._data?.message || 'Could not update user role on the backend.',
      color: 'error'
    })
  }
}

const updateUserStatus = async (id: number, newStatus: string) => {
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: { status: newStatus }
    })
    const target = data.value.find(u => u.id === id)
    if (target) target.status = newStatus as any
    toast.add({ title: 'Status Updated', description: `User account is now ${newStatus.toUpperCase()}.`, color: 'success' })
  } catch (error: any) {
    toast.add({
      title: 'Update Failed',
      description: error?.response?._data?.message || 'Could not update user status on the backend.',
      color: 'error'
    })
  }
}

const deleteCustomer = (id: number) => {
  customerIdToDelete.value = id
  isSingleDeleteOpen.value = true
}

const executeSingleDelete = async () => {
  if (!customerIdToDelete.value) return
  const id = customerIdToDelete.value
  isActionRunning.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
      credentials: 'include'
    })
    data.value = data.value.filter(u => u.id !== id)
    toast.add({ title: 'Customer Deleted', description: 'The customer has been removed from the database.', color: 'success' })
    isSingleDeleteOpen.value = false
  } catch (error: any) {
    toast.add({
      title: 'Delete Failed',
      description: error?.response?._data?.message || 'Could not delete customer from the backend.',
      color: 'error'
    })
  } finally {
    isActionRunning.value = false
    customerIdToDelete.value = null
  }
}

const handleBulkDelete = async () => {
  if (!table.value?.tableApi) return
  const selectedRows = table.value.tableApi.getFilteredSelectedRowModel().rows
  const selectedIds = selectedRows.map(r => r.original.id)
  if (!selectedIds.length) return

  pending.value = true
  try {
    await Promise.all(
      selectedIds.map(id => $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
        credentials: 'include'
      }))
    )
    data.value = data.value.filter(u => !selectedIds.includes(u.id))
    rowSelection.value = {}
    toast.add({ title: 'Customers Deleted', description: `Removed ${selectedIds.length} customer(s).`, color: 'success' })
  } catch (error: any) {
    toast.add({
      title: 'Bulk Delete Failed',
      description: error?.response?._data?.message || 'One or more deletions failed on the backend.',
      color: 'error'
    })
    await refresh()
  } finally {
    pending.value = false
  }
}

const handleBulkAction = (action: 'promote' | 'demote' | 'activate' | 'suspend') => {
  if (!table.value?.tableApi) return
  const selectedRows = table.value.tableApi.getFilteredSelectedRowModel().rows
  if (!selectedRows.length) return
  pendingBulkAction.value = action
  isBulkConfirmOpen.value = true
}

const executeBulkAction = async () => {
  if (!table.value?.tableApi || !pendingBulkAction.value) return
  const action = pendingBulkAction.value
  const selectedRows = table.value.tableApi.getFilteredSelectedRowModel().rows
  const selectedIds = selectedRows.map(r => r.original.id)
  if (!selectedIds.length) return

  isActionRunning.value = true
  pending.value = true
  try {
    await Promise.all(selectedIds.map((id) => {
      if (action === 'promote') return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/role`, { method: 'PUT', headers: authHeaders(), credentials: 'include', body: { role: 'admin' } })
      if (action === 'demote') return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/role`, { method: 'PUT', headers: authHeaders(), credentials: 'include', body: { role: 'user' } })
      if (action === 'activate') return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/status`, { method: 'PUT', headers: authHeaders(), credentials: 'include', body: { status: 'active' } })
      return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/status`, { method: 'PUT', headers: authHeaders(), credentials: 'include', body: { status: 'suspended' } })
    }))

    selectedIds.forEach((id) => {
      const u = data.value.find(item => item.id === id)
      if (u) {
        if (action === 'promote') (u as any).role = 'admin'
        if (action === 'demote') (u as any).role = 'user'
        if (action === 'activate') u.status = 'active' as any
        if (action === 'suspend') u.status = 'suspended' as any
      }
    })

    toast.add({ title: 'Bulk Action Successful', description: `Successfully updated ${selectedIds.length} customers.`, color: 'success' })
    rowSelection.value = {}
    isBulkConfirmOpen.value = false
  } catch (error: any) {
    toast.add({
      title: 'Bulk Action Failed',
      description: error?.response?._data?.message || 'Could not complete bulk update on the backend.',
      color: 'error'
    })
    await refresh()
  } finally {
    isActionRunning.value = false
    pendingBulkAction.value = null
    pending.value = false
  }
}

const bulkActionItems = computed(() => [
  { type: 'label', label: 'Bulk Role Management' },
  { label: 'Promote to Admin', icon: 'i-lucide-shield-check', onSelect: () => handleBulkAction('promote') },
  { label: 'Demote to User', icon: 'i-lucide-shield-minus', onSelect: () => handleBulkAction('demote') },
  { type: 'separator' },
  { type: 'label', label: 'Bulk Status Management' },
  { label: 'Activate Accounts', icon: 'i-lucide-check-circle', onSelect: () => handleBulkAction('activate') },
  { label: 'Suspend Accounts', icon: 'i-lucide-ban', onSelect: () => handleBulkAction('suspend') }
])

function getRowItems(row: Row<User>) {
  const items: any[] = [
    { type: 'label', label: 'View & Navigate' },
    { label: 'View customer details', icon: 'i-lucide-user', to: `/admin/customers/${row.original.id}` },
    { label: 'View customer payments', icon: 'i-lucide-wallet', to: `/admin/customers/${row.original.id}/payments` },
    {
      label: 'Copy customer ID', icon: 'i-lucide-copy', onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({ title: 'Copied to clipboard', description: 'Customer ID copied to clipboard' })
      }
    },
    { type: 'separator' },
    { type: 'label', label: 'Access Management' }
  ]

  if (row.original.role === 'admin') {
    items.push({ label: "Demote to User", icon: "i-lucide-shield-minus", onSelect: () => updateUserRole(row.original.id, 'user') })
  } else {
    items.push({ label: "Promote to Admin", icon: "i-lucide-shield-check", onSelect: () => updateUserRole(row.original.id, 'admin') })
  }

  if (row.original.status === 'suspended') {
    items.push({ label: "Activate Account", icon: "i-lucide-check-circle", onSelect: () => updateUserStatus(row.original.id, 'active') })
  } else {
    items.push({ label: "Suspend Account", icon: "i-lucide-ban", onSelect: () => updateUserStatus(row.original.id, 'suspended') })
  }

  items.push(
    { type: 'separator' },
    { label: 'Delete customer', icon: 'i-lucide-trash', color: 'error', onSelect: () => deleteCustomer(row.original.id) }
  )

  return items
}

const columns: TableColumn<User>[] = [
  {
    id: 'select',
    header: ({ table }) =>
      h(UCheckbox, {
        'modelValue': table.getIsSomePageRowsSelected() ? 'indeterminate' : table.getIsAllPageRowsSelected(),
        'onUpdate:modelValue': (value: boolean | 'indeterminate') => table.toggleAllPageRowsSelected(!!value),
        'ariaLabel': 'Select all'
      }),
    cell: ({ row }) =>
      h(UCheckbox, {
        'modelValue': row.getIsSelected(),
        'onUpdate:modelValue': (value: boolean | 'indeterminate') => row.toggleSelected(!!value),
        'ariaLabel': 'Select row'
      })
  },
  { accessorKey: 'id', header: 'ID' },
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      return h('div', { class: 'flex items-center gap-3' }, [
        h(UAvatar, { src: row.original.avatar?.src || row.original.avatar, alt: row.original.name, size: 'lg' }),
        h('div', undefined, [
          h('p', { class: 'font-medium text-highlighted' }, row.original.name),
          h('p', { class: 'text-xs text-muted' }, `@${(row.original.name || '').replace(/\s+/g, '').toLowerCase()}`)
        ])
      ])
    }
  },
  {
    accessorKey: 'email',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()
      return h(UButton, {
        color: 'neutral', variant: 'ghost', label: 'Email',
        icon: isSorted ? (isSorted === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow') : 'i-lucide-arrow-up-down',
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
      })
    }
  },
  { accessorKey: 'location', header: 'Location', cell: ({ row }) => row.original.location || 'Unknown' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const color = { active: 'success' as const, subscribed: 'success' as const, suspended: 'error' as const }[row.original.status] || 'neutral'
      return h(UBadge, { class: 'capitalize', variant: 'subtle', color }, () => row.original.status || 'active')
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      return h('div', { class: 'text-right' }, h(UDropdownMenu, { content: { align: 'end' }, items: getRowItems(row) }, () => h(UButton, { icon: 'i-lucide-ellipsis-vertical', color: 'neutral', variant: 'ghost', class: 'ml-auto' })))
    }
  }
]
</script>

<template>
  <UDashboardPanel id="customers">
    <template #header>
      <UDashboardNavbar title="Customers">
        <template #right>
          <CustomersAddModal @created="refresh" />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UAlert
        v-if="loadError"
        icon="i-lucide-alert-triangle"
        color="error"
        variant="subtle"
        title="Backend Error"
        :description="loadError"
        :actions="[{ label: 'Retry', onClick: refresh }]"
        class="mb-4"
      />

      <div class="flex flex-wrap items-center justify-between gap-1.5 mb-4">
        <UInput v-model="searchQuery" class="max-w-sm w-full sm:w-auto" icon="i-lucide-search" placeholder="Search by ID, name, email..." />

        <div class="flex flex-wrap items-center gap-1.5 w-full sm:w-auto mt-2 sm:mt-0">
          <UDropdownMenu
            v-if="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :items="bulkActionItems"
            :content="{ align: 'end' }"
          >
            <UButton label="Bulk Actions" color="primary" variant="soft" trailing-icon="i-lucide-chevron-down" />
          </UDropdownMenu>

          <CustomersDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            @confirm="handleBulkDelete"
          >
            <UButton v-if="table?.tableApi?.getFilteredSelectedRowModel().rows.length" label="Delete" color="error" variant="subtle" icon="i-lucide-trash">
              <template #trailing>
                <UKbd>{{ table?.tableApi?.getFilteredSelectedRowModel().rows.length }}</UKbd>
              </template>
            </UButton>
          </CustomersDeleteModal>

          <USelect
            v-model="statusFilter"
            :items="availableStatuses"
            :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
            placeholder="Filter status" class="min-w-32 flex-1 sm:flex-none"
          />

          <UDropdownMenu
            :items="table?.tableApi?.getAllColumns().filter((c: any) => c.getCanHide()).map((c: any) => ({
                label: upperFirst(c.id), type: 'checkbox' as const, checked: c.getIsVisible(),
                onUpdateChecked(checked: boolean) { table?.tableApi?.getColumn(c.id)?.toggleVisibility(!!checked) },
                onSelect(e?: Event) { e?.preventDefault() }
              }))"
            :content="{ align: 'end' }"
          >
            <UButton label="Display" color="neutral" variant="outline" trailing-icon="i-lucide-settings-2" class="w-full sm:w-auto justify-center" />
          </UDropdownMenu>
        </div>
      </div>

      <div class="w-full overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
        <div class="min-w-[1000px]">
          <UTable
            ref="table"
            v-model:column-visibility="columnVisibility"
            v-model:row-selection="rowSelection"
            v-model:pagination="pagination"
            :pagination-options="{ getPaginationRowModel: getPaginationRowModel() }"
            class="w-full"
            :data="filteredData"
            :columns="columns"
            :loading="pending"
            :ui="{
              base: 'w-full',
              th: 'whitespace-nowrap',
              td: 'whitespace-nowrap'
            }"
          />
        </div>
      </div>

      <div class="flex items-center justify-between gap-3 pt-4 mt-auto">
        <div class="text-sm text-muted">
          {{ table?.tableApi?.getFilteredSelectedRowModel().rows.length || 0 }} of {{ table?.tableApi?.getFilteredRowModel().rows.length || 0 }} row(s) selected.
        </div>
        <UPagination
          :default-page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1"
          :items-per-page="table?.tableApi?.getState().pagination.pageSize"
          :total="table?.tableApi?.getFilteredRowModel().rows.length"
          @update:page="(p: number) => table?.tableApi?.setPageIndex(p - 1)"
        />
      </div>

      <UModal v-model:open="isSingleDeleteOpen" title="Delete Customer" description="This will permanently delete the customer from the database.">
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton label="Cancel" color="neutral" variant="subtle" @click="isSingleDeleteOpen = false" />
            <UButton label="Delete" color="error" :loading="isActionRunning" @click="executeSingleDelete" />
          </div>
        </template>
      </UModal>

      <UModal
        v-model:open="isBulkConfirmOpen"
        title="Confirm Bulk Action"
        :description="`Apply '${pendingBulkAction || ''}' to ${table?.tableApi?.getFilteredSelectedRowModel().rows.length || 0} selected customer(s)?`"
      >
        <template #footer>
          <div class="flex justify-end gap-2 w-full">
            <UButton label="Cancel" color="neutral" variant="subtle" @click="isBulkConfirmOpen = false" />
            <UButton label="Confirm" color="primary" :loading="isActionRunning" @click="executeBulkAction" />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>

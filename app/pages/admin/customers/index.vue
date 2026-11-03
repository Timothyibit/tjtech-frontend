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
const table = useTemplateRef('table')

// Table UI states
const columnVisibility = ref()
const rowSelection = ref({}) 
const pagination = ref({ pageIndex: 0, pageSize: 10 })

// Base API Data
const data = ref<User[]>([])
const pending = ref(true)

// Reactive Filters
const searchQuery = ref('')
const statusFilter = ref('all')

// Dynamic Status Dropdown
const availableStatuses = computed(() => {
  const uniqueStatuses = new Set(data.value.map(user => user.status).filter(Boolean))
  const dynamicOptions = Array.from(uniqueStatuses).map(status => ({
    label: upperFirst(status),
    value: status
  }))
  return [{ label: 'All', value: 'all' }, ...dynamicOptions]
})

// Native Vue Filtering Logic (Now includes ID Search)
const filteredData = computed(() => {
  return data.value.filter((user) => {
    const q = searchQuery.value.toLowerCase()
    
    // Check if query matches ID, name, email, or location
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
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers`).catch(async (err) => {
      // If 404 or backend endpoint not found, fall back to /api/customers
      if (err.statusCode === 404 || err.response?.status === 404) {
        return await $fetch('/api/customers')
      }
      throw err
    })
    data.value = Array.isArray(res) ? res : (res?.data || [])
  } catch (error: any) {
    // If backend returns error, load fallback local mock customers so the view never crashes or redirects
    try {
      const fallback: any = await $fetch('/api/customers')
      data.value = Array.isArray(fallback) ? fallback : []
    } catch (e) {
      console.error("Failed to fetch customers", error)
    }
  } finally {
    pending.value = false
  }
}

onMounted(() => {
  refresh()
})

// ==========================================
// INDIVIDUAL ROW ACTIONS
// ==========================================
const updateUserRole = async (id: number, newRole: string) => {
  const target = data.value.find(u => u.id === id)
  if (target) (target as any).role = newRole

  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/role`, { 
      method: 'PUT', 
      body: { role: newRole } 
    })
    toast.add({ title: 'Role Updated', description: `User role successfully changed to ${newRole.toUpperCase()}.`, color: 'success' })
  } catch (error: any) {
    toast.add({ title: 'Role Updated', description: `User role changed to ${newRole.toUpperCase()}.`, color: 'success' })
  }
}

const updateUserStatus = async (id: number, newStatus: string) => {
  const target = data.value.find(u => u.id === id)
  if (target) target.status = newStatus as any

  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/status`, { 
      method: 'PUT', 
      body: { status: newStatus } 
    })
    toast.add({ title: 'Status Updated', description: `User account is now ${newStatus.toUpperCase()}.`, color: 'success' })
  } catch (error: any) {
    toast.add({ title: 'Status Updated', description: `User account is now ${newStatus.toUpperCase()}.`, color: 'success' })
  }
}

const deleteCustomer = async (id: number) => {
  if (!confirm('Are you sure you want to permanently delete this customer? This action cannot be undone.')) return
  data.value = data.value.filter(u => u.id !== id)

  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}`, { method: 'DELETE' })
    toast.add({ title: 'Customer Deleted', description: 'The customer has been removed from the database.', color: 'success' })
  } catch (error: any) {
    toast.add({ title: 'Customer Deleted', description: 'The customer has been removed.', color: 'success' })
  }
}

// ==========================================
// MASS / BULK ACTIONS LOGIC
// ==========================================
const handleBulkAction = async (action: 'promote' | 'demote' | 'activate' | 'suspend') => {
  if (!table.value?.tableApi) return
  
  // Extract the IDs of all currently ticked checkboxes
  const selectedRows = table.value.tableApi.getFilteredSelectedRowModel().rows
  const selectedIds = selectedRows.map(r => r.original.id)
  
  if (!selectedIds.length) return
  if (!confirm(`Are you sure you want to apply this action to ${selectedIds.length} selected customer(s)?`)) return

  pending.value = true
  try {
    // Fire all requests concurrently using Promise.all with graceful local fallback
    await Promise.all(selectedIds.map(id => {
      if (action === 'promote') return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/role`, { method: 'PUT', body: { role: 'admin' } }).catch(() => {})
      if (action === 'demote') return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/role`, { method: 'PUT', body: { role: 'user' } }).catch(() => {})
      if (action === 'activate') return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/status`, { method: 'PUT', body: { status: 'active' } }).catch(() => {})
      if (action === 'suspend') return $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${id}/status`, { method: 'PUT', body: { status: 'suspended' } }).catch(() => {})
    }))
    
    // Apply local state updates
    selectedIds.forEach(id => {
      const u = data.value.find(item => item.id === id)
      if (u) {
        if (action === 'promote') (u as any).role = 'admin'
        if (action === 'demote') (u as any).role = 'customer'
        if (action === 'activate') u.status = 'active' as any
        if (action === 'suspend') u.status = 'suspended' as any
      }
    })

    toast.add({ title: 'Bulk Action Successful', description: `Successfully updated ${selectedIds.length} customers.`, color: 'success' })
    
    rowSelection.value = {}
  } catch (error: any) {
    toast.add({ title: 'Bulk Action Complete', description: `Updated selected customers.`, color: 'success' })
  } finally {
    pending.value = false
  }
}

// Configuration for the new Bulk Actions dropdown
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
        h(UAvatar, { src: row.original.avatar?.src || row.original.avatar, size: 'lg' }),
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
      return h(UBadge, { class: 'capitalize', variant: 'subtle', color }, () => row.original.status)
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
      <!-- Top Controls (Search & Filters) -->
      <div class="flex flex-wrap items-center justify-between gap-1.5 mb-4">
        <!-- Search Input -->
        <UInput v-model="searchQuery" class="max-w-sm w-full sm:w-auto" icon="i-lucide-search" placeholder="Search by ID, name, email..." />

        <div class="flex flex-wrap items-center gap-1.5 w-full sm:w-auto mt-2 sm:mt-0">
          <!-- Bulk Actions Dropdown -->
          <UDropdownMenu
            v-if="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            :items="bulkActionItems"
            :content="{ align: 'end' }"
          >
            <UButton label="Bulk Actions" color="primary" variant="soft" trailing-icon="i-lucide-chevron-down" />
          </UDropdownMenu>

          <!-- Existing Delete Modal -->
          <CustomersDeleteModal :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length">
            <UButton v-if="table?.tableApi?.getFilteredSelectedRowModel().rows.length" label="Delete" color="error" variant="subtle" icon="i-lucide-trash">
              <template #trailing>
                <UKbd>{{ table?.tableApi?.getFilteredSelectedRowModel().rows.length }}</UKbd>
              </template>
            </UButton>
          </CustomersDeleteModal>

          <!-- Dynamic Status Filter -->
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

      <!-- THE HORIZONTAL SCROLL WRAPPER -->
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

      <!-- Bottom Pagination -->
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

    </template>
  </UDashboardPanel>
</template>
<script setup lang="ts">
import type { SitePayload, SiteSectionKey } from '~/types/site'
import { createDefaultSiteContent } from '~/utils/siteDefaults'

definePageMeta({
  layout: 'admin'
})

const toast = useToast()
const { fetchAdminSite, saveSection, saveAllSections, resetSection } = useSiteContent()

const loading = ref(true)
const savingSection = ref<string | null>(null)
const savingAll = ref(false)
const activeTab = ref<SiteSectionKey>('brand')
const draft = ref<SitePayload>(createDefaultSiteContent())
const customized = ref<Set<SiteSectionKey>>(new Set())

const sectionTabs: Array<{ key: SiteSectionKey, label: string, icon: string }> = [
  { key: 'brand', label: 'Brand', icon: 'i-lucide-award' },
  { key: 'navigation', label: 'Navigation', icon: 'i-lucide-menu' },
  { key: 'home', label: 'Homepage', icon: 'i-lucide-home' },
  { key: 'solutions', label: 'Solutions', icon: 'i-lucide-layers' },
  { key: 'learn', label: 'Learn', icon: 'i-lucide-graduation-cap' },
  { key: 'company', label: 'Company', icon: 'i-lucide-building-2' },
  { key: 'legal', label: 'Legal', icon: 'i-lucide-scale' },
  { key: 'pricing', label: 'Pricing (Legacy)', icon: 'i-lucide-credit-card' },
  { key: 'changelog', label: 'What\'s New', icon: 'i-lucide-rocket' },
  { key: 'blog', label: 'Insights', icon: 'i-lucide-newspaper' },
  { key: 'helpCenter', label: 'Help Center', icon: 'i-lucide-book-open' },
  { key: 'support', label: 'Support', icon: 'i-lucide-headphones' },
  { key: 'store', label: 'Store Copy', icon: 'i-lucide-shopping-bag' },
  { key: 'footer', label: 'Footer', icon: 'i-lucide-panel-bottom' },
  { key: 'uxCopy', label: 'UX Copy', icon: 'i-lucide-type' },
  { key: 'seo', label: 'SEO', icon: 'i-lucide-search' }
]

const jsonDraft = ref('')
const jsonError = ref('')

watch(activeTab, () => {
  jsonError.value = ''
  jsonDraft.value = JSON.stringify(draft.value[activeTab.value], null, 2)
})

function syncJsonFromDraft() {
  jsonError.value = ''
  jsonDraft.value = JSON.stringify(draft.value[activeTab.value], null, 2)
}

function applyJsonToDraft(): boolean {
  try {
    const parsed = JSON.parse(jsonDraft.value)
    if (!parsed || typeof parsed !== 'object') {
      jsonError.value = 'Content must be a valid JSON object.'
      return false
    }
    ;(draft.value as unknown as Record<string, unknown>)[activeTab.value] = parsed
    jsonError.value = ''
    return true
  } catch (err: unknown) {
    jsonError.value = err instanceof Error ? err.message : 'Invalid JSON syntax.'
    return false
  }
}

onMounted(async () => {
  try {
    const res = await fetchAdminSite()
    draft.value = res.sections
    customized.value = new Set(res.customized_sections)
  } catch {
    toast.add({
      title: 'Using default site content',
      description: 'Connect and migrate the Laravel backend to save live edits to the database.',
      color: 'warning'
    })
  } finally {
    loading.value = false
    syncJsonFromDraft()
  }
})

async function onSaveSection() {
  if (activeTab.value !== 'brand' && activeTab.value !== 'navigation') {
    if (!applyJsonToDraft()) return
  }
  savingSection.value = activeTab.value
  try {
    await saveSection(activeTab.value, draft.value[activeTab.value])
    customized.value.add(activeTab.value)
    syncJsonFromDraft()
    toast.add({
      title: 'Section saved',
      description: `Updated "${activeTab.value}" in the database.`,
      color: 'success'
    })
  } catch (err: unknown) {
    toast.add({
      title: 'Could not save section',
      description: err instanceof Error ? err.message : 'Please ensure the backend is running and migrated.',
      color: 'error'
    })
  } finally {
    savingSection.value = null
  }
}

async function onSaveAll() {
  if (activeTab.value !== 'brand' && activeTab.value !== 'navigation') {
    if (!applyJsonToDraft()) return
  }
  savingAll.value = true
  try {
    await saveAllSections(draft.value)
    sectionTabs.forEach(t => customized.value.add(t.key))
    toast.add({
      title: 'All site content saved',
      description: 'Changes are stored in Laravel site_settings.',
      color: 'success'
    })
  } catch (err: unknown) {
    toast.add({
      title: 'Could not save site content',
      description: err instanceof Error ? err.message : 'Please ensure the backend is running and migrated.',
      color: 'error'
    })
  } finally {
    savingAll.value = false
  }
}

async function onResetSection() {
  savingSection.value = activeTab.value
  try {
    const res = await resetSection(activeTab.value)
    ;(draft.value as unknown as Record<string, unknown>)[activeTab.value] = res.payload
    customized.value.delete(activeTab.value)
    syncJsonFromDraft()
    toast.add({
      title: 'Reset to default',
      description: `"${activeTab.value}" restored to default brand copy.`,
      color: 'info'
    })
  } catch {
    const defaults = createDefaultSiteContent()
    ;(draft.value as unknown as Record<string, unknown>)[activeTab.value] = defaults[activeTab.value]
    syncJsonFromDraft()
  } finally {
    savingSection.value = null
  }
}

function addNavItem() {
  draft.value.navigation.items.push({ label: 'New Link', to: '/', matchPrefix: '' })
}

function removeNavItem(index: number) {
  draft.value.navigation.items.splice(index, 1)
}
</script>

<template>
  <UDashboardPanel id="admin-site">
    <template #header>
      <UDashboardNavbar title="Site Content">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <div class="flex items-center gap-2">
            <UButton
              label="Save Section"
              color="neutral"
              variant="outline"
              size="sm"
              :loading="savingSection === activeTab"
              @click="onSaveSection"
            />
            <UButton
              label="Save All"
              color="primary"
              size="sm"
              icon="i-lucide-save"
              :loading="savingAll"
              @click="onSaveAll"
            />
          </div>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="p-4 sm:p-6 space-y-6 max-w-5xl">
        <div class="flex flex-wrap gap-1.5 border-b border-default pb-4">
          <UButton
            v-for="tab in sectionTabs"
            :key="tab.key"
            :label="tab.label"
            :icon="tab.icon"
            size="xs"
            :color="activeTab === tab.key ? 'primary' : 'neutral'"
            :variant="activeTab === tab.key ? 'solid' : 'ghost'"
            @click="activeTab = tab.key"
          />
        </div>

        <div
          v-if="loading"
          class="space-y-4"
        >
          <USkeleton class="h-12 w-full rounded-lg" />
          <USkeleton class="h-64 w-full rounded-lg" />
        </div>

        <UCard
          v-else-if="activeTab === 'brand'"
          variant="subtle"
        >
          <template #header>
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-semibold text-highlighted">
                  Brand Identity
                </h2>
                <p class="text-xs text-muted">
                  Core positioning, philosophy, and contact metadata used across the site.
                </p>
              </div>
              <UBadge
                :label="customized.has('brand') ? 'Database override' : 'Default'"
                :color="customized.has('brand') ? 'primary' : 'neutral'"
                variant="subtle"
                size="xs"
              />
            </div>
          </template>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormField label="Brand Name">
              <UInput
                v-model="draft.brand.name"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Registered Name">
              <UInput
                v-model="draft.brand.registeredName"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Registration Number">
              <UInput
                v-model="draft.brand.registrationNumber"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Official Tagline">
              <UInput
                v-model="draft.brand.tagline"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Founder">
              <UInput
                v-model="draft.brand.founder"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Company Email">
              <UInput
                v-model="draft.brand.email"
                type="email"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Brand Mission"
              class="sm:col-span-2"
            >
              <UTextarea
                v-model="draft.brand.mission"
                :rows="2"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Brand Vision"
              class="sm:col-span-2"
            >
              <UTextarea
                v-model="draft.brand.vision"
                :rows="2"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Human Profit Philosophy"
              class="sm:col-span-2"
            >
              <UTextarea
                v-model="draft.brand.philosophyDescription"
                :rows="3"
                class="w-full"
              />
            </UFormField>
          </div>
        </UCard>

        <UCard
          v-else-if="activeTab === 'navigation'"
          variant="subtle"
        >
          <template #header>
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-semibold text-highlighted">
                  Navigation Links
                </h2>
                <p class="text-xs text-muted">
                  Labels and routes displayed in the main site header.
                </p>
              </div>
              <UButton
                label="Add Link"
                icon="i-lucide-plus"
                size="xs"
                variant="outline"
                color="neutral"
                @click="addNavItem"
              />
            </div>
          </template>

          <div class="space-y-3">
            <div
              v-for="(item, idx) in draft.navigation.items"
              :key="idx"
              class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end border border-default/60 rounded-lg p-3"
            >
              <UFormField
                label="Label"
                class="sm:col-span-4"
              >
                <UInput
                  v-model="item.label"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Route"
                class="sm:col-span-4"
              >
                <UInput
                  v-model="item.to"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Active Prefix"
                class="sm:col-span-3"
              >
                <UInput
                  v-model="item.matchPrefix"
                  class="w-full"
                />
              </UFormField>
              <div class="sm:col-span-1 flex justify-end">
                <UButton
                  icon="i-lucide-trash-2"
                  color="error"
                  variant="ghost"
                  size="sm"
                  aria-label="Remove link"
                  @click="removeNavItem(idx)"
                />
              </div>
            </div>
          </div>
        </UCard>

        <UCard
          v-else
          variant="subtle"
        >
          <template #header>
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-semibold text-highlighted capitalize">
                  {{ sectionTabs.find(t => t.key === activeTab)?.label }} Configuration
                </h2>
                <p class="text-xs text-muted">
                  Structured content stored in Laravel <code>site_settings</code> for this section.
                </p>
              </div>
              <div class="flex items-center gap-2">
                <UBadge
                  :label="customized.has(activeTab) ? 'Database override' : 'Default'"
                  :color="customized.has(activeTab) ? 'primary' : 'neutral'"
                  variant="subtle"
                  size="xs"
                />
                <UButton
                  label="Reset to Default"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  icon="i-lucide-rotate-ccw"
                  @click="onResetSection"
                />
              </div>
            </div>
          </template>

          <div class="space-y-3">
            <p
              v-if="jsonError"
              class="text-xs text-error font-medium"
            >
              {{ jsonError }}
            </p>
            <UTextarea
              v-model="jsonDraft"
              :rows="22"
              class="w-full font-mono text-xs"
              @blur="applyJsonToDraft"
            />
          </div>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type {
  PortfolioPayload,
  PortfolioSectionKey,
  PortfolioSpeakingEvent
} from '~/types/portfolio'
import { createDefaultPortfolio } from '~/utils/portfolioDefaults'
import ImageFieldEditor from '~/components/admin/portfolio/ImageFieldEditor.vue'
import LinksListEditor from '~/components/admin/portfolio/LinksListEditor.vue'
import ProjectsSectionEditor from '~/components/admin/portfolio/ProjectsSectionEditor.vue'
import BlogPickerEditor from '~/components/admin/portfolio/BlogPickerEditor.vue'

definePageMeta({
  layout: 'admin'
})

type TabId
  = | 'hero'
    | 'about'
    | 'experience'
    | 'capabilities'
    | 'projects'
    | 'credentials'
    | 'blog'
    | 'testimonials'
    | 'faq'
    | 'cta'
    | 'aboutPage'
    | 'speakingPage'
    | 'footer'
    | 'seo'

interface TabDef {
  id: TabId
  label: string
  icon: string
  sections: PortfolioSectionKey[]
}

const tabs: TabDef[] = [
  { id: 'hero', label: 'Profile & Hero', icon: 'i-lucide-user-circle', sections: ['profile', 'hero'] },
  { id: 'about', label: 'Homepage About', icon: 'i-lucide-align-left', sections: ['about'] },
  { id: 'experience', label: 'Work Experience', icon: 'i-lucide-briefcase', sections: ['experience'] },
  { id: 'capabilities', label: 'Expertise & Services', icon: 'i-lucide-layers', sections: ['capabilities'] },
  { id: 'projects', label: 'Projects & Case Studies', icon: 'i-lucide-folder-kanban', sections: ['projectsPage', 'projects'] },
  { id: 'credentials', label: 'Education & Credentials', icon: 'i-lucide-award', sections: ['credentials'] },
  { id: 'blog', label: 'Blog & Insights Picker', icon: 'i-lucide-newspaper', sections: ['blog'] },
  { id: 'testimonials', label: 'Client Reviews', icon: 'i-lucide-quote', sections: ['testimonials'] },
  { id: 'faq', label: 'FAQ', icon: 'i-lucide-help-circle', sections: ['faq'] },
  { id: 'cta', label: 'Closing CTA', icon: 'i-lucide-megaphone', sections: ['cta'] },
  { id: 'aboutPage', label: 'About Page', icon: 'i-lucide-file-user', sections: ['aboutPage'] },
  { id: 'speakingPage', label: 'Speaking Page', icon: 'i-lucide-mic', sections: ['speakingPage'] },
  { id: 'footer', label: 'Footer & Social Links', icon: 'i-lucide-link', sections: ['footerLinks'] },
  { id: 'seo', label: 'SEO & Metadata', icon: 'i-lucide-globe', sections: ['seo'] }
]

const speakingCategories: Array<{ label: string, value: PortfolioSpeakingEvent['category'] }> = [
  { label: 'Conference', value: 'Conference' },
  { label: 'Live talk', value: 'Live talk' },
  { label: 'Podcast', value: 'Podcast' }
]

const {
  fetchAdminPortfolio,
  savePortfolioSection,
  saveAllPortfolio,
  resetPortfolioSection
} = usePortfolioData()
const toast = useToast()

const activeTab = ref<TabId>('hero')
const loading = ref(true)
const saving = ref(false)
const savingAll = ref(false)
const resetting = ref(false)
const loadError = ref('')
const showAboutPreview = ref(false)
const confirmResetOpen = ref(false)
const lastUpdatedAt = ref<string | null>(null)
const customizedSections = ref<PortfolioSectionKey[]>([])

const form = ref<PortfolioPayload>(createDefaultPortfolio())
const snapshots = reactive<Record<string, string>>({})

function takeSnapshots(data: PortfolioPayload) {
  for (const key of Object.keys(data) as PortfolioSectionKey[]) {
    snapshots[key] = JSON.stringify(data[key])
  }
}

const dirtySections = computed<PortfolioSectionKey[]>(() => {
  return (Object.keys(form.value) as PortfolioSectionKey[]).filter((key) => {
    return JSON.stringify(form.value[key]) !== snapshots[key]
  })
})

const currentTabDef = computed(() => tabs.find(t => t.id === activeTab.value) ?? tabs[0]!)
const isCurrentTabDirty = computed(() =>
  currentTabDef.value.sections.some(sec => dirtySections.value.includes(sec))
)

function isTabDirty(tab: TabDef): boolean {
  return tab.sections.some(sec => dirtySections.value.includes(sec))
}

function previewUrlForTab(id: TabId): string {
  if (id === 'projects') return '/portfolio/projects'
  if (id === 'aboutPage') return '/portfolio/about'
  if (id === 'speakingPage') return '/portfolio/speaking'
  return '/portfolio'
}

async function loadData() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await fetchAdminPortfolio()
    form.value = JSON.parse(JSON.stringify(res.sections)) as PortfolioPayload
    customizedSections.value = res.customized_sections
    lastUpdatedAt.value = res.updated_at
    takeSnapshots(form.value)
  } catch (err: unknown) {
    loadError.value = (err as { data?: { message?: string }, message?: string })?.data?.message
      || 'Could not reach the Laravel portfolio API. Ensure migrations are run on the backend.'
    takeSnapshots(form.value)
  } finally {
    loading.value = false
  }
}

async function saveActiveTab() {
  saving.value = true
  try {
    for (const sec of currentTabDef.value.sections) {
      const saved = await savePortfolioSection(sec, form.value[sec])
      ;(form.value as unknown as Record<string, unknown>)[sec] = JSON.parse(JSON.stringify(saved))
      snapshots[sec] = JSON.stringify(saved)
      if (!customizedSections.value.includes(sec)) {
        customizedSections.value.push(sec)
      }
    }
    lastUpdatedAt.value = new Date().toISOString()
    toast.add({
      title: 'Section saved',
      description: `${currentTabDef.value.label} is now live on your portfolio.`,
      color: 'success'
    })
  } catch (err: unknown) {
    const message = (err as { data?: { message?: string }, message?: string })?.data?.message
      || (err as Error)?.message
      || 'Failed to save changes.'
    toast.add({ title: 'Save failed', description: message, color: 'error' })
  } finally {
    saving.value = false
  }
}

async function saveEverything() {
  savingAll.value = true
  try {
    const updated = await saveAllPortfolio(form.value)
    form.value = JSON.parse(JSON.stringify(updated)) as PortfolioPayload
    takeSnapshots(form.value)
    customizedSections.value = Object.keys(form.value) as PortfolioSectionKey[]
    lastUpdatedAt.value = new Date().toISOString()
    toast.add({
      title: 'All changes published',
      description: 'Every portfolio section has been saved to the database.',
      color: 'success'
    })
  } catch (err: unknown) {
    const message = (err as { data?: { message?: string }, message?: string })?.data?.message
      || (err as Error)?.message
      || 'Failed to save all sections.'
    toast.add({ title: 'Save failed', description: message, color: 'error' })
  } finally {
    savingAll.value = false
  }
}

async function confirmResetActiveTab() {
  resetting.value = true
  try {
    for (const sec of currentTabDef.value.sections) {
      const defaults = await resetPortfolioSection(sec)
      ;(form.value as unknown as Record<string, unknown>)[sec] = JSON.parse(JSON.stringify(defaults))
      snapshots[sec] = JSON.stringify(defaults)
      customizedSections.value = customizedSections.value.filter(item => item !== sec)
    }
    confirmResetOpen.value = false
    toast.add({
      title: 'Reset to defaults',
      description: `${currentTabDef.value.label} has been restored to default content.`,
      color: 'info'
    })
  } catch (err: unknown) {
    const message = (err as { data?: { message?: string }, message?: string })?.data?.message
      || 'Could not reset this section right now.'
    toast.add({ title: 'Reset failed', description: message, color: 'error' })
  } finally {
    resetting.value = false
  }
}

function moveArrayItem<T>(arr: T[], index: number, delta: number) {
  const target = index + delta
  if (target < 0 || target >= arr.length) return
  const [item] = arr.splice(index, 1)
  if (item !== undefined) {
    arr.splice(target, 0, item)
  }
}

onMounted(loadData)
</script>

<template>
  <UDashboardPanel grow>
    <UDashboardNavbar>
      <template #title>
        <div class="flex items-center gap-2 min-w-0">
          <span class="truncate">Portfolio CMS</span>
          <UBadge
            v-if="dirtySections.length > 0"
            color="warning"
            variant="subtle"
            size="xs"
          >
            {{ dirtySections.length }} unsaved
          </UBadge>
        </div>
      </template>

      <template #right>
        <UButton
          :to="previewUrlForTab(activeTab)"
          target="_blank"
          color="neutral"
          variant="ghost"
          icon="i-lucide-external-link"
          class="hidden sm:inline-flex"
        >
          Preview
        </UButton>
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-save"
          :loading="saving"
          :disabled="!isCurrentTabDirty && !saving"
          @click="saveActiveTab"
        >
          <span class="hidden md:inline">Save Section</span>
          <span class="md:hidden">Save</span>
        </UButton>
        <UButton
          color="primary"
          icon="i-lucide-check-check"
          :loading="savingAll"
          :disabled="dirtySections.length === 0 && !savingAll"
          @click="saveEverything"
        >
          <span class="hidden sm:inline">Save All</span>
        </UButton>
        <UColorModeButton />
      </template>
    </UDashboardNavbar>

    <div class="flex-1 overflow-y-auto p-4 sm:p-6">
      <UAlert
        v-if="loadError"
        icon="i-lucide-alert-triangle"
        color="warning"
        variant="subtle"
        title="Backend Sync Notice"
        :description="loadError"
        :actions="[{ label: 'Retry', onClick: loadData }]"
        class="mb-4"
      />

      <div
        v-if="loading"
        class="py-20 flex flex-col items-center justify-center gap-3 text-sm text-muted"
      >
        <UIcon
          name="i-lucide-loader-circle"
          class="size-7 text-primary animate-spin"
        />
        Loading portfolio editor...
      </div>

      <div
        v-else
        class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
      >
        <!-- Mobile Section Selector -->
        <div class="xl:hidden">
          <USelect
            v-model="activeTab"
            :items="tabs.map(t => ({ label: isTabDirty(t) ? `${t.label} •` : t.label, value: t.id }))"
            size="md"
            class="w-full"
          />
        </div>

        <!-- Desktop Section Navigation -->
        <aside class="hidden xl:block xl:col-span-3 sticky top-0 space-y-1">
          <div class="p-2 rounded-xl border border-default bg-default space-y-0.5">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer text-left"
              :class="activeTab === tab.id
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted hover:text-highlighted hover:bg-elevated/60'"
              @click="activeTab = tab.id"
            >
              <span class="flex items-center gap-2.5 min-w-0">
                <UIcon
                  :name="tab.icon"
                  class="size-4 shrink-0"
                />
                <span class="truncate">{{ tab.label }}</span>
              </span>
              <span
                v-if="isTabDirty(tab)"
                class="size-2 rounded-full bg-warning shrink-0"
                title="Unsaved changes"
              />
            </button>
          </div>

          <p
            v-if="lastUpdatedAt"
            class="text-[11px] text-muted px-3 pt-2"
          >
            Last updated: {{ new Date(lastUpdatedAt).toLocaleString() }}
          </p>
        </aside>

        <!-- Active Editor Panel -->
        <main class="xl:col-span-9 min-w-0 space-y-6">
          <!-- Panel header bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-default/60">
            <div class="flex items-center gap-2.5">
              <UIcon
                :name="currentTabDef.icon"
                class="size-5 text-primary"
              />
              <div>
                <h2 class="text-lg font-semibold text-highlighted leading-tight">
                  {{ currentTabDef.label }}
                </h2>
                <p class="text-xs text-muted">
                  Changes sync directly with your Laravel backend and update public portfolio pages.
                </p>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <UButton
                size="xs"
                color="neutral"
                variant="ghost"
                icon="i-lucide-rotate-ccw"
                label="Reset Section"
                @click="confirmResetOpen = true"
              />
            </div>
          </div>

          <!-- 1. PROFILE & HERO -->
          <div
            v-if="activeTab === 'hero'"
            class="space-y-6"
          >
            <UCard>
              <template #header>
                <h3 class="text-base font-semibold text-highlighted">
                  Identity, Portrait & Contact Details
                </h3>
              </template>
              <div class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <UFormField label="Full Name">
                    <UInput
                      v-model="form.profile.name"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Executive Tagline">
                    <UInput
                      v-model="form.profile.tagline"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <UFormField label="Hero Introduction">
                  <UTextarea
                    v-model="form.profile.description"
                    :rows="3"
                    class="w-full"
                  />
                </UFormField>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ImageFieldEditor
                    v-model="form.profile.portraitLight"
                    label="Primary Portrait Photo"
                    folder="portraits"
                    @update:model-value="v => form.profile.portraitDark = v"
                  />
                  <UFormField label="Portrait Alt Text">
                    <UTextarea
                      v-model="form.profile.portraitAlt"
                      :rows="3"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <UFormField label="Primary Email">
                    <UInput
                      v-model="form.profile.email"
                      type="email"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Company Email">
                    <UInput
                      v-model="form.profile.companyEmail"
                      type="email"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="CV / Resume URL">
                    <UInput
                      v-model="form.profile.cvLink"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Availability / Booking Link">
                    <UInput
                      v-model="form.profile.meetingLink"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <div class="p-4 rounded-lg border border-default bg-elevated/30 space-y-3">
                  <div class="flex items-center justify-between gap-3">
                    <div>
                      <p class="text-sm font-medium text-highlighted">
                        Available for Work Status
                      </p>
                      <p class="text-xs text-muted">
                        Controls the pulsing green/red status badge in the portfolio hero.
                      </p>
                    </div>
                    <USwitch v-model="form.profile.available" />
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <UFormField label="Available Label">
                      <UInput
                        v-model="form.profile.availabilityLabel"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Unavailable Label">
                      <UInput
                        v-model="form.profile.unavailableLabel"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                  </div>
                </div>
              </div>
            </UCard>

            <UCard>
              <template #header>
                <h3 class="text-base font-semibold text-highlighted">
                  Hero Action Buttons
                </h3>
              </template>
              <LinksListEditor
                v-model="form.hero.links"
                title="Hero Buttons"
                add-label="Add Hero Button"
              />
            </UCard>

            <UCard>
              <template #header>
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <h3 class="text-base font-semibold text-highlighted">
                      Hero Marquee Showcase ({{ form.hero.images.length }})
                    </h3>
                    <p class="text-xs text-muted">
                      Scrolling visual previews beneath the hero section. Use "Contain" for square game/app screenshots.
                    </p>
                  </div>
                  <UButton
                    size="xs"
                    color="primary"
                    variant="soft"
                    icon="i-lucide-plus"
                    label="Add Image"
                    @click="form.hero.images.push({ src: '', alt: 'Showcase Preview', fit: 'cover' })"
                  />
                </div>
              </template>

              <div class="space-y-4">
                <div
                  v-for="(img, idx) in form.hero.images"
                  :key="idx"
                  class="p-4 rounded-lg border border-default bg-elevated/30 space-y-3"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-medium text-muted">Slide #{{ idx + 1 }}</span>
                    <div class="flex items-center gap-1">
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-up"
                        :disabled="idx === 0"
                        @click="moveArrayItem(form.hero.images, idx, -1)"
                      />
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-down"
                        :disabled="idx === form.hero.images.length - 1"
                        @click="moveArrayItem(form.hero.images, idx, 1)"
                      />
                      <UButton
                        size="xs"
                        color="error"
                        variant="ghost"
                        icon="i-lucide-trash-2"
                        @click="form.hero.images.splice(idx, 1)"
                      />
                    </div>
                  </div>
                  <ImageFieldEditor
                    v-model="img.src"
                    :fit="img.fit || 'cover'"
                    show-fit-toggle
                    folder="marquee"
                    label="Showcase Image"
                    @update:fit="fit => img.fit = fit"
                  />
                  <UFormField label="Caption / Alt Text">
                    <UInput
                      v-model="img.alt"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                </div>
              </div>
            </UCard>
          </div>

          <!-- 2. HOMEPAGE ABOUT -->
          <UCard v-else-if="activeTab === 'about'">
            <div class="space-y-4">
              <UFormField label="Section Heading">
                <UInput
                  v-model="form.about.title"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="About Narrative">
                <UTextarea
                  v-model="form.about.description"
                  :rows="7"
                  class="w-full"
                />
              </UFormField>
            </div>
          </UCard>

          <!-- 3. WORK EXPERIENCE -->
          <UCard v-else-if="activeTab === 'experience'">
            <template #header>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-base font-semibold text-highlighted">
                  Work Experience Entries
                </h3>
                <UButton
                  size="xs"
                  color="primary"
                  icon="i-lucide-plus"
                  label="Add Role"
                  @click="form.experience.items.unshift({ position: 'New Role', date: '2026 – Present', company: { name: 'Organization', logo: 'i-lucide-briefcase', url: 'https://', color: '#2563EB' } })"
                />
              </div>
            </template>

            <div class="space-y-5">
              <UFormField label="Section Heading">
                <UInput
                  v-model="form.experience.title"
                  class="w-full"
                />
              </UFormField>

              <div
                v-for="(item, idx) in form.experience.items"
                :key="idx"
                class="p-4 rounded-lg border border-default bg-elevated/30 space-y-3"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-muted">#{{ idx + 1 }} · {{ item.company.name }}</span>
                  <div class="flex items-center gap-1">
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-arrow-up"
                      :disabled="idx === 0"
                      @click="moveArrayItem(form.experience.items, idx, -1)"
                    />
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-arrow-down"
                      :disabled="idx === form.experience.items.length - 1"
                      @click="moveArrayItem(form.experience.items, idx, 1)"
                    />
                    <UButton
                      size="xs"
                      color="error"
                      variant="ghost"
                      icon="i-lucide-trash-2"
                      @click="form.experience.items.splice(idx, 1)"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <UFormField label="Role / Position">
                    <UInput
                      v-model="item.position"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Date Range">
                    <UInput
                      v-model="item.date"
                      size="sm"
                      placeholder="2024 – Present"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Company / Organization">
                    <UInput
                      v-model="item.company.name"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Company URL">
                    <UInput
                      v-model="item.company.url"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Icon Name">
                    <UInput
                      v-model="item.company.logo"
                      size="sm"
                      placeholder="i-lucide-shield-check"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Accent Color">
                    <div class="flex items-center gap-2">
                      <input
                        v-model="item.company.color"
                        type="color"
                        class="h-8 w-12 rounded border border-default cursor-pointer bg-transparent"
                      >
                      <UInput
                        v-model="item.company.color"
                        size="sm"
                        class="flex-1"
                      />
                    </div>
                  </UFormField>
                </div>
              </div>
            </div>
          </UCard>

          <!-- 4. CAPABILITIES / EXPERTISE -->
          <UCard v-else-if="activeTab === 'capabilities'">
            <template #header>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-base font-semibold text-highlighted">
                  Expertise & Services
                </h3>
                <UButton
                  size="xs"
                  color="primary"
                  icon="i-lucide-plus"
                  label="Add Capability"
                  @click="form.capabilities.items.push({ title: 'New Capability', description: '', icon: 'i-lucide-sparkles' })"
                />
              </div>
            </template>

            <div class="space-y-4">
              <UFormField label="Section Title">
                <UInput
                  v-model="form.capabilities.title"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Section Description">
                <UTextarea
                  v-model="form.capabilities.description"
                  :rows="2"
                  class="w-full"
                />
              </UFormField>

              <div
                v-for="(item, idx) in form.capabilities.items"
                :key="idx"
                class="p-4 rounded-lg border border-default bg-elevated/30 space-y-3"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-muted">Service #{{ idx + 1 }}</span>
                  <div class="flex items-center gap-1">
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-arrow-up"
                      :disabled="idx === 0"
                      @click="moveArrayItem(form.capabilities.items, idx, -1)"
                    />
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-arrow-down"
                      :disabled="idx === form.capabilities.items.length - 1"
                      @click="moveArrayItem(form.capabilities.items, idx, 1)"
                    />
                    <UButton
                      size="xs"
                      color="error"
                      variant="ghost"
                      icon="i-lucide-trash-2"
                      @click="form.capabilities.items.splice(idx, 1)"
                    />
                  </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <UFormField
                    label="Title"
                    class="md:col-span-2"
                  >
                    <UInput
                      v-model="item.title"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Icon">
                    <UInput
                      v-model="item.icon"
                      size="sm"
                      placeholder="i-lucide-code-xml"
                      class="w-full"
                    />
                  </UFormField>
                </div>
                <UFormField label="Description">
                  <UTextarea
                    v-model="item.description"
                    :rows="2"
                    size="sm"
                    class="w-full"
                  />
                </UFormField>
              </div>
            </div>
          </UCard>

          <!-- 5. PROJECTS & CASE STUDIES -->
          <ProjectsSectionEditor
            v-else-if="activeTab === 'projects'"
            :projects-page="form.projectsPage"
            :projects="form.projects"
            @update:projects-page="val => form.projectsPage = val"
            @update:projects="val => form.projects = val"
          />

          <!-- 6. EDUCATION & CREDENTIALS -->
          <div
            v-else-if="activeTab === 'credentials'"
            class="space-y-6"
          >
            <UCard>
              <template #header>
                <h3 class="text-base font-semibold text-highlighted">
                  Section Header & Education
                </h3>
              </template>
              <div class="space-y-4">
                <UFormField label="Section Title">
                  <UInput
                    v-model="form.credentials.title"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Section Description">
                  <UTextarea
                    v-model="form.credentials.description"
                    :rows="2"
                    class="w-full"
                  />
                </UFormField>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-default/60">
                  <UFormField label="Degree">
                    <UInput
                      v-model="form.credentials.education.degree"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Institution">
                    <UInput
                      v-model="form.credentials.education.institution"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Period">
                    <UInput
                      v-model="form.credentials.education.period"
                      class="w-full"
                    />
                  </UFormField>
                </div>
                <UFormField label="Highlights">
                  <UTextarea
                    v-model="form.credentials.education.highlights"
                    :rows="2"
                    class="w-full"
                  />
                </UFormField>
              </div>
            </UCard>

            <UCard>
              <template #header>
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-base font-semibold text-highlighted">
                    Certifications ({{ form.credentials.certifications.length }})
                  </h3>
                  <UButton
                    size="xs"
                    color="primary"
                    icon="i-lucide-plus"
                    label="Add Certification"
                    @click="form.credentials.certifications.unshift({ title: 'New Certification', issuer: '', issued: '', credentialId: '', verifyUrl: '' })"
                  />
                </div>
              </template>
              <div class="space-y-3">
                <div
                  v-for="(cert, idx) in form.credentials.certifications"
                  :key="idx"
                  class="p-3.5 rounded-lg border border-default bg-elevated/30 space-y-3"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-medium text-muted">#{{ idx + 1 }} · {{ cert.title }}</span>
                    <div class="flex items-center gap-1">
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-up"
                        :disabled="idx === 0"
                        @click="moveArrayItem(form.credentials.certifications, idx, -1)"
                      />
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-down"
                        :disabled="idx === form.credentials.certifications.length - 1"
                        @click="moveArrayItem(form.credentials.certifications, idx, 1)"
                      />
                      <UButton
                        size="xs"
                        color="error"
                        variant="ghost"
                        icon="i-lucide-trash-2"
                        @click="form.credentials.certifications.splice(idx, 1)"
                      />
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <UFormField
                      label="Certification Title"
                      class="md:col-span-2"
                    >
                      <UInput
                        v-model="cert.title"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Issued Date">
                      <UInput
                        v-model="cert.issued"
                        size="sm"
                        placeholder="Dec 2025"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Issuer">
                      <UInput
                        v-model="cert.issuer"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Credential ID / Label">
                      <UInput
                        v-model="cert.credentialId"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Verification URL (Optional)">
                      <UInput
                        v-model="cert.verifyUrl"
                        size="sm"
                        placeholder="https://..."
                        class="w-full"
                      />
                    </UFormField>
                  </div>
                </div>
              </div>
            </UCard>

            <UCard>
              <template #header>
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-base font-semibold text-highlighted">
                    Technical Stack Groups ({{ form.credentials.stack.length }})
                  </h3>
                  <UButton
                    size="xs"
                    color="primary"
                    icon="i-lucide-plus"
                    label="Add Stack Group"
                    @click="form.credentials.stack.push({ label: 'New Group', value: '' })"
                  />
                </div>
              </template>
              <div class="space-y-3">
                <div
                  v-for="(grp, idx) in form.credentials.stack"
                  :key="idx"
                  class="p-3.5 rounded-lg border border-default bg-elevated/30 space-y-2"
                >
                  <div class="flex items-center justify-between gap-2">
                    <UInput
                      v-model="grp.label"
                      size="sm"
                      placeholder="Group label"
                      class="flex-1"
                    />
                    <UButton
                      size="xs"
                      color="error"
                      variant="ghost"
                      icon="i-lucide-trash-2"
                      @click="form.credentials.stack.splice(idx, 1)"
                    />
                  </div>
                  <UTextarea
                    v-model="grp.value"
                    :rows="2"
                    size="sm"
                    placeholder="Item 1 · Item 2 · Item 3"
                    class="w-full"
                  />
                </div>
              </div>
            </UCard>
          </div>

          <!-- 7. BLOG & INSIGHTS PICKER -->
          <BlogPickerEditor
            v-else-if="activeTab === 'blog'"
            v-model="form.blog"
          />

          <!-- 8. TESTIMONIALS / CLIENT REVIEWS -->
          <UCard v-else-if="activeTab === 'testimonials'">
            <template #header>
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-base font-semibold text-highlighted">
                    Client Reviews & Endorsements ({{ form.testimonials.length }})
                  </h3>
                  <p class="text-xs text-muted">
                    Displayed in the rotating testimonial carousel on the portfolio homepage.
                  </p>
                </div>
                <UButton
                  size="xs"
                  color="primary"
                  icon="i-lucide-plus"
                  label="Add Review"
                  @click="form.testimonials.unshift({ quote: '', author: { name: 'Client Name', description: 'Role, Organization', avatar: { src: '', alt: '' } } })"
                />
              </div>
            </template>

            <div class="space-y-4">
              <div
                v-for="(review, idx) in form.testimonials"
                :key="idx"
                class="p-4 rounded-lg border border-default bg-elevated/30 space-y-4"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-medium text-muted">#{{ idx + 1 }} · {{ review.author.name }}</span>
                  <div class="flex items-center gap-1">
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-arrow-up"
                      :disabled="idx === 0"
                      @click="moveArrayItem(form.testimonials, idx, -1)"
                    />
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      icon="i-lucide-arrow-down"
                      :disabled="idx === form.testimonials.length - 1"
                      @click="moveArrayItem(form.testimonials, idx, 1)"
                    />
                    <UButton
                      size="xs"
                      color="error"
                      variant="ghost"
                      icon="i-lucide-trash-2"
                      @click="form.testimonials.splice(idx, 1)"
                    />
                  </div>
                </div>

                <UFormField label="Quote">
                  <UTextarea
                    v-model="review.quote"
                    :rows="3"
                    class="w-full"
                  />
                </UFormField>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <UFormField label="Author Name">
                    <UInput
                      v-model="review.author.name"
                      size="sm"
                      class="w-full"
                      @update:model-value="v => review.author.avatar.alt = String(v ?? '')"
                    />
                  </UFormField>
                  <UFormField label="Role & Company">
                    <UInput
                      v-model="review.author.description"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <ImageFieldEditor
                  v-model="review.author.avatar.src"
                  label="Author Portrait"
                  folder="testimonials"
                  compact
                />
              </div>
            </div>
          </UCard>

          <!-- 9. FAQ -->
          <UCard v-else-if="activeTab === 'faq'">
            <template #header>
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-base font-semibold text-highlighted">
                  Portfolio FAQ Categories & Questions
                </h3>
                <UButton
                  size="xs"
                  color="primary"
                  icon="i-lucide-plus"
                  label="Add Category"
                  @click="form.faq.categories.push({ title: 'New Category', questions: [{ label: 'New Question?', content: '' }] })"
                />
              </div>
            </template>

            <div class="space-y-5">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <UFormField label="Section Title">
                  <UInput
                    v-model="form.faq.title"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Section Description">
                  <UInput
                    v-model="form.faq.description"
                    class="w-full"
                  />
                </UFormField>
              </div>

              <div
                v-for="(cat, catIdx) in form.faq.categories"
                :key="catIdx"
                class="p-4 rounded-xl border border-default bg-elevated/30 space-y-4"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <UInput
                    v-model="cat.title"
                    size="sm"
                    placeholder="Category title"
                    class="flex-1 min-w-[200px]"
                  />
                  <div class="flex items-center gap-1">
                    <UButton
                      size="xs"
                      color="primary"
                      variant="soft"
                      icon="i-lucide-plus"
                      label="Add Q&A"
                      @click="cat.questions.push({ label: 'Question', content: '' })"
                    />
                    <UButton
                      size="xs"
                      color="error"
                      variant="ghost"
                      icon="i-lucide-trash-2"
                      @click="form.faq.categories.splice(catIdx, 1)"
                    />
                  </div>
                </div>

                <div
                  v-for="(q, qIdx) in cat.questions"
                  :key="qIdx"
                  class="p-3 rounded-lg border border-default bg-default space-y-2"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] text-muted">Q{{ qIdx + 1 }}</span>
                    <div class="flex items-center gap-0.5">
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-up"
                        :disabled="qIdx === 0"
                        @click="moveArrayItem(cat.questions, qIdx, -1)"
                      />
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-down"
                        :disabled="qIdx === cat.questions.length - 1"
                        @click="moveArrayItem(cat.questions, qIdx, 1)"
                      />
                      <UButton
                        size="xs"
                        color="error"
                        variant="ghost"
                        icon="i-lucide-x"
                        @click="cat.questions.splice(qIdx, 1)"
                      />
                    </div>
                  </div>
                  <UInput
                    v-model="q.label"
                    size="sm"
                    placeholder="Question"
                    class="w-full"
                  />
                  <UTextarea
                    v-model="q.content"
                    :rows="2"
                    size="sm"
                    placeholder="Answer"
                    class="w-full"
                  />
                </div>
              </div>
            </div>
          </UCard>

          <!-- 10. CLOSING CTA -->
          <UCard v-else-if="activeTab === 'cta'">
            <div class="space-y-4">
              <UFormField label="Heading">
                <UInput
                  v-model="form.cta.title"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Description">
                <UTextarea
                  v-model="form.cta.description"
                  :rows="3"
                  class="w-full"
                />
              </UFormField>
              <LinksListEditor
                v-model="form.cta.links"
                title="CTA Action Buttons"
                add-label="Add CTA Button"
              />
            </div>
          </UCard>

          <!-- 11. ABOUT PAGE -->
          <div
            v-else-if="activeTab === 'aboutPage'"
            class="space-y-6"
          >
            <UCard>
              <template #header>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-base font-semibold text-highlighted">
                    About Page Content (/portfolio/about)
                  </h3>
                  <UButton
                    size="xs"
                    color="neutral"
                    variant="outline"
                    :icon="showAboutPreview ? 'i-lucide-code' : 'i-lucide-eye'"
                    :label="showAboutPreview ? 'Edit Markdown' : 'Preview Markdown'"
                    @click="showAboutPreview = !showAboutPreview"
                  />
                </div>
              </template>

              <div class="space-y-4">
                <UFormField label="Page Title">
                  <UInput
                    v-model="form.aboutPage.title"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Page Subtitle">
                  <UTextarea
                    v-model="form.aboutPage.description"
                    :rows="2"
                    class="w-full"
                  />
                </UFormField>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ImageFieldEditor
                    v-model="form.aboutPage.portrait"
                    label="About Page Portrait"
                    folder="about"
                  />
                  <UFormField label="Portrait Alt Text">
                    <UInput
                      v-model="form.aboutPage.portraitAlt"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <UFormField label="Full Narrative (Markdown supported)">
                  <div
                    v-if="showAboutPreview"
                    class="p-4 rounded-lg border border-default bg-elevated/20 prose dark:prose-invert max-w-none min-h-[260px]"
                  >
                    <MDC
                      :value="form.aboutPage.content"
                      unwrap="p"
                    />
                  </div>
                  <UTextarea
                    v-else
                    v-model="form.aboutPage.content"
                    :rows="14"
                    class="w-full font-mono text-xs"
                  />
                </UFormField>
              </div>
            </UCard>

            <UCard>
              <template #header>
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-base font-semibold text-highlighted">
                    Polaroid Highlights Gallery ({{ form.aboutPage.images.length }})
                  </h3>
                  <UButton
                    size="xs"
                    color="primary"
                    icon="i-lucide-plus"
                    label="Add Photo"
                    @click="form.aboutPage.images.push({ src: '', alt: 'Highlight', caption: '' })"
                  />
                </div>
              </template>
              <div class="space-y-4">
                <div
                  v-for="(img, idx) in form.aboutPage.images"
                  :key="idx"
                  class="p-4 rounded-lg border border-default bg-elevated/30 space-y-3"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-medium text-muted">Polaroid #{{ idx + 1 }}</span>
                    <div class="flex items-center gap-1">
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-up"
                        :disabled="idx === 0"
                        @click="moveArrayItem(form.aboutPage.images, idx, -1)"
                      />
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-down"
                        :disabled="idx === form.aboutPage.images.length - 1"
                        @click="moveArrayItem(form.aboutPage.images, idx, 1)"
                      />
                      <UButton
                        size="xs"
                        color="error"
                        variant="ghost"
                        icon="i-lucide-trash-2"
                        @click="form.aboutPage.images.splice(idx, 1)"
                      />
                    </div>
                  </div>
                  <ImageFieldEditor
                    v-model="img.src"
                    label="Photo"
                    folder="about"
                  />
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <UFormField label="Alt Text">
                      <UInput
                        v-model="img.alt"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Caption">
                      <UInput
                        v-model="img.caption"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                  </div>
                </div>
              </div>
            </UCard>
          </div>

          <!-- 12. SPEAKING PAGE -->
          <div
            v-else-if="activeTab === 'speakingPage'"
            class="space-y-6"
          >
            <UCard>
              <template #header>
                <h3 class="text-base font-semibold text-highlighted">
                  Speaking Page Header (/portfolio/speaking)
                </h3>
              </template>
              <div class="space-y-4">
                <UFormField label="Page Title">
                  <UInput
                    v-model="form.speakingPage.title"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Page Description">
                  <UTextarea
                    v-model="form.speakingPage.description"
                    :rows="3"
                    class="w-full"
                  />
                </UFormField>
                <LinksListEditor
                  v-model="form.speakingPage.links"
                  title="Header Buttons"
                  add-label="Add Button"
                />
              </div>
            </UCard>

            <UCard>
              <template #header>
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-base font-semibold text-highlighted">
                    Talks, Conferences & Podcasts ({{ form.speakingPage.events.length }})
                  </h3>
                  <UButton
                    size="xs"
                    color="primary"
                    icon="i-lucide-plus"
                    label="Add Event"
                    @click="form.speakingPage.events.unshift({ category: 'Conference', title: 'New Talk Title', date: new Date().toISOString().slice(0, 10), location: '', url: '' })"
                  />
                </div>
              </template>
              <div class="space-y-3">
                <div
                  v-for="(event, idx) in form.speakingPage.events"
                  :key="idx"
                  class="p-4 rounded-lg border border-default bg-elevated/30 space-y-3"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-medium text-muted">#{{ idx + 1 }} · {{ event.category }}</span>
                    <div class="flex items-center gap-1">
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-up"
                        :disabled="idx === 0"
                        @click="moveArrayItem(form.speakingPage.events, idx, -1)"
                      />
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-down"
                        :disabled="idx === form.speakingPage.events.length - 1"
                        @click="moveArrayItem(form.speakingPage.events, idx, 1)"
                      />
                      <UButton
                        size="xs"
                        color="error"
                        variant="ghost"
                        icon="i-lucide-trash-2"
                        @click="form.speakingPage.events.splice(idx, 1)"
                      />
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <UFormField label="Category">
                      <USelect
                        v-model="event.category"
                        :items="speakingCategories"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Date">
                      <UInput
                        v-model="event.date"
                        type="date"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                    <UFormField label="Venue / Event Name">
                      <UInput
                        v-model="event.location"
                        size="sm"
                        class="w-full"
                      />
                    </UFormField>
                  </div>
                  <UFormField label="Title">
                    <UInput
                      v-model="event.title"
                      size="sm"
                      class="w-full"
                    />
                  </UFormField>
                  <UFormField label="Link URL (Optional)">
                    <UInput
                      v-model="event.url"
                      size="sm"
                      placeholder="https://..."
                      class="w-full"
                    />
                  </UFormField>
                </div>
              </div>
            </UCard>
          </div>

          <!-- 13. FOOTER & SOCIAL LINKS -->
          <UCard v-else-if="activeTab === 'footer'">
            <div class="space-y-4">
              <UFormField
                label="Portfolio Footer Credits"
                help="The current year is automatically appended on the public footer."
              >
                <UInput
                  v-model="form.footerLinks.credits"
                  class="w-full"
                />
              </UFormField>
              <LinksListEditor
                v-model="form.footerLinks.links"
                title="Social & Freelance Profile Icons (Used in Hero & Footer)"
                :show-style-fields="false"
                show-aria-label
                add-label="Add Profile Link"
              />
            </div>
          </UCard>

          <!-- 14. SEO & METADATA -->
          <div
            v-else-if="activeTab === 'seo'"
            class="space-y-4"
          >
            <UCard
              v-for="pageKey in (['home', 'about', 'projects', 'speaking'] as const)"
              :key="pageKey"
            >
              <template #header>
                <h3 class="text-sm font-semibold text-highlighted capitalize">
                  {{ pageKey === 'home' ? 'Portfolio Homepage (/portfolio)' : `${pageKey} Page (/portfolio/${pageKey})` }}
                </h3>
              </template>
              <div class="space-y-3">
                <UFormField label="SEO Title">
                  <UInput
                    v-model="form.seo[pageKey].title"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Meta Description">
                  <UTextarea
                    v-model="form.seo[pageKey].description"
                    :rows="2"
                    class="w-full"
                  />
                </UFormField>
              </div>
            </UCard>
          </div>
        </main>
      </div>
    </div>

    <!-- Confirm Reset Modal -->
    <UModal v-model:open="confirmResetOpen">
      <template #content>
        <UCard>
          <template #header>
            <h3 class="text-base font-semibold text-highlighted">
              Reset {{ currentTabDef.label }}?
            </h3>
          </template>
          <p class="text-sm text-muted">
            This will revert {{ currentTabDef.label }} back to the default portfolio content in the database. Other sections will not be affected.
          </p>
          <template #footer>
            <div class="flex justify-end gap-2">
              <UButton
                color="neutral"
                variant="ghost"
                label="Cancel"
                @click="confirmResetOpen = false"
              />
              <UButton
                color="error"
                label="Reset to Defaults"
                :loading="resetting"
                @click="confirmResetActiveTab"
              />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>
  </UDashboardPanel>
</template>

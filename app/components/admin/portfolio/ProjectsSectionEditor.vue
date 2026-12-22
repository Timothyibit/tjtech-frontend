<script setup lang="ts">
import { ref } from 'vue'
import type { PortfolioProject, PortfolioProjectsPage } from '~/types/portfolio'
import ImageFieldEditor from './ImageFieldEditor.vue'
import LinksListEditor from './LinksListEditor.vue'

const props = defineProps<{
  projectsPage: PortfolioProjectsPage
  projects: PortfolioProject[]
}>()

const emit = defineEmits<{
  'update:projectsPage': [value: PortfolioProjectsPage]
  'update:projects': [value: PortfolioProject[]]
}>()

const { uploadPortfolioImage } = usePortfolioData()
const toast = useToast()

const expandedIndex = ref<number | null>(0)
const newScreenshotUrl = ref<Record<number, string>>({})
const uploadingGalleryIndex = ref<number | null>(null)

function patchPage(patch: Partial<PortfolioProjectsPage>) {
  emit('update:projectsPage', { ...props.projectsPage, ...patch })
}

function cloneProjects(): PortfolioProject[] {
  return props.projects.map(p => ({
    ...p,
    screenshots: [...(p.screenshots || [])],
    tags: [...(p.tags || [])]
  }))
}

function addProject() {
  const next = cloneProjects()
  const slug = `project-${Date.now()}`
  next.unshift({
    id: slug,
    title: 'New Project Case Study',
    category: 'Software Engineering',
    role: 'Lead Software Engineer',
    contributors: '',
    description: '',
    impact: '',
    image: '',
    fit: 'cover',
    screenshots: [],
    url: '',
    secondaryUrl: '',
    secondaryLabel: '',
    repoUrl: '',
    tags: [],
    date: new Date().toISOString().slice(0, 10),
    featured: true
  })
  emit('update:projects', next)
  expandedIndex.value = 0
}

function updateProject(index: number, patch: Partial<PortfolioProject>) {
  const next = cloneProjects()
  next[index] = { ...next[index], ...patch } as PortfolioProject
  emit('update:projects', next)
}

function moveProject(index: number, delta: number) {
  const next = cloneProjects()
  const target = index + delta
  if (target < 0 || target >= next.length) return
  const [moved] = next.splice(index, 1)
  if (moved) {
    next.splice(target, 0, moved)
    emit('update:projects', next)
    if (expandedIndex.value === index) expandedIndex.value = target
    else if (expandedIndex.value === target) expandedIndex.value = index
  }
}

function removeProject(index: number) {
  const next = cloneProjects()
  next.splice(index, 1)
  emit('update:projects', next)
  expandedIndex.value = next.length > 0 ? Math.min(index, next.length - 1) : null
}

function updateTags(index: number, raw: string) {
  const tags = raw
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
  updateProject(index, { tags })
}

function addScreenshotUrl(index: number) {
  const url = (newScreenshotUrl.value[index] || '').trim()
  if (!url) return
  const current = props.projects[index]?.screenshots || []
  updateProject(index, { screenshots: [...current, url] })
  newScreenshotUrl.value[index] = ''
}

function moveScreenshot(projectIdx: number, shotIdx: number, delta: number) {
  const shots = [...(props.projects[projectIdx]?.screenshots || [])]
  const target = shotIdx + delta
  if (target < 0 || target >= shots.length) return
  const [moved] = shots.splice(shotIdx, 1)
  if (moved) {
    shots.splice(target, 0, moved)
    updateProject(projectIdx, { screenshots: shots })
  }
}

function removeScreenshot(projectIdx: number, shotIdx: number) {
  const shots = [...(props.projects[projectIdx]?.screenshots || [])]
  shots.splice(shotIdx, 1)
  updateProject(projectIdx, { screenshots: shots })
}

async function uploadScreenshots(projectIdx: number, event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])
  if (!files.length) return

  uploadingGalleryIndex.value = projectIdx
  try {
    const uploadedUrls: string[] = []
    for (const file of files) {
      const url = await uploadPortfolioImage(file, 'projects')
      uploadedUrls.push(url)
    }
    const current = props.projects[projectIdx]?.screenshots || []
    const cover = props.projects[projectIdx]?.image || uploadedUrls[0] || ''
    updateProject(projectIdx, {
      image: cover,
      screenshots: [...current, ...uploadedUrls]
    })
    toast.add({
      title: `${uploadedUrls.length} screenshot${uploadedUrls.length > 1 ? 's' : ''} uploaded`,
      description: 'Save the Projects section to publish.',
      color: 'success'
    })
  } catch (err: unknown) {
    const message = (err as { data?: { message?: string }, message?: string })?.data?.message
      || (err as Error)?.message
      || 'Could not upload gallery images.'
    toast.add({ title: 'Upload failed', description: message, color: 'error' })
  } finally {
    uploadingGalleryIndex.value = null
    input.value = ''
  }
}

function dateInputValue(raw?: string): string {
  if (!raw) return ''
  return raw.slice(0, 10)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page & Section Headings -->
    <UCard>
      <template #header>
        <div class="space-y-0.5">
          <h3 class="text-base font-semibold text-highlighted">
            Projects Page & Homepage Section Copy
          </h3>
          <p class="text-xs text-muted">
            Customize the headings, intro text, and action buttons for both the homepage preview and the full /portfolio/projects page.
          </p>
        </div>
      </template>

      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField label="Projects Page Title (/portfolio/projects)">
            <UInput
              :model-value="projectsPage.title"
              class="w-full"
              @update:model-value="v => patchPage({ title: String(v ?? '') })"
            />
          </UFormField>

          <UFormField label="Homepage Section Title">
            <UInput
              :model-value="projectsPage.sectionTitle"
              class="w-full"
              @update:model-value="v => patchPage({ sectionTitle: String(v ?? '') })"
            />
          </UFormField>
        </div>

        <UFormField label="Projects Page Intro">
          <UTextarea
            :model-value="projectsPage.description"
            :rows="2"
            class="w-full"
            @update:model-value="v => patchPage({ description: String(v ?? '') })"
          />
        </UFormField>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField label="Homepage Section Description">
            <UTextarea
              :model-value="projectsPage.sectionDescription"
              :rows="2"
              class="w-full"
              @update:model-value="v => patchPage({ sectionDescription: String(v ?? '') })"
            />
          </UFormField>

          <UFormField label="Homepage 'Explore All' Button Label">
            <UInput
              :model-value="projectsPage.exploreAllLabel"
              class="w-full"
              @update:model-value="v => patchPage({ exploreAllLabel: String(v ?? '') })"
            />
          </UFormField>
        </div>

        <LinksListEditor
          :model-value="projectsPage.links"
          title="Projects Page Header Buttons"
          add-label="Add Header Button"
          @update:model-value="links => patchPage({ links })"
        />
      </div>
    </UCard>

    <!-- Project Case Studies CRUD -->
    <UCard>
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-semibold text-highlighted">
              Case Studies ({{ projects.length }})
            </h3>
            <p class="text-xs text-muted">
              Add, edit, reorder, upload screenshots, toggle image framing (Cover vs Contain), and choose which projects appear on the homepage.
            </p>
          </div>
          <UButton
            color="primary"
            icon="i-lucide-plus"
            label="Add Project"
            @click="addProject"
          />
        </div>
      </template>

      <div class="space-y-3">
        <div
          v-for="(project, index) in projects"
          :key="project.id || index"
          class="border border-default rounded-xl overflow-hidden bg-default"
        >
          <!-- Accordion Header -->
          <div
            class="flex items-center justify-between gap-3 px-4 py-3 bg-elevated/40 cursor-pointer hover:bg-elevated/70 transition-colors"
            @click="expandedIndex = expandedIndex === index ? null : index"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="size-11 rounded-md overflow-hidden border border-default shrink-0 flex items-center justify-center"
                :class="project.fit === 'contain' ? 'bg-[#262626]' : 'bg-muted'"
              >
                <img
                  v-if="project.image"
                  :src="project.image"
                  :alt="project.title"
                  class="w-full h-full"
                  :class="project.fit === 'contain' ? 'object-contain p-0.5' : 'object-cover object-top'"
                >
                <UIcon
                  v-else
                  name="i-lucide-folder"
                  class="size-4 text-muted"
                />
              </div>

              <div class="min-w-0">
                <p class="text-sm font-semibold text-highlighted truncate">
                  {{ project.title || 'Untitled Project' }}
                </p>
                <p class="text-xs text-muted truncate">
                  {{ project.category }} · {{ dateInputValue(project.date) }} · {{ project.screenshots?.length || 0 }} screenshot{{ (project.screenshots?.length || 0) === 1 ? '' : 's' }}
                </p>
              </div>
            </div>

            <div
              class="flex items-center gap-1 shrink-0"
              @click.stop
            >
              <UBadge
                v-if="project.featured !== false"
                color="success"
                variant="subtle"
                size="xs"
                class="hidden sm:inline-flex"
              >
                Homepage
              </UBadge>
              <UButton
                size="xs"
                color="neutral"
                variant="ghost"
                icon="i-lucide-arrow-up"
                :disabled="index === 0"
                @click="moveProject(index, -1)"
              />
              <UButton
                size="xs"
                color="neutral"
                variant="ghost"
                icon="i-lucide-arrow-down"
                :disabled="index === projects.length - 1"
                @click="moveProject(index, 1)"
              />
              <UButton
                size="xs"
                color="error"
                variant="ghost"
                icon="i-lucide-trash-2"
                @click="removeProject(index)"
              />
              <UButton
                size="xs"
                color="neutral"
                variant="ghost"
                :icon="expandedIndex === index ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
                @click="expandedIndex = expandedIndex === index ? null : index"
              />
            </div>
          </div>

          <!-- Expanded Editor Body -->
          <div
            v-show="expandedIndex === index"
            class="p-4 sm:p-5 border-t border-default space-y-5"
          >
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <UFormField
                label="Project Title"
                class="md:col-span-2"
              >
                <UInput
                  :model-value="project.title"
                  class="w-full"
                  @update:model-value="v => updateProject(index, { title: String(v ?? '') })"
                />
              </UFormField>

              <UFormField label="Category">
                <UInput
                  :model-value="project.category"
                  placeholder="e.g. EdTech, PropTech"
                  class="w-full"
                  @update:model-value="v => updateProject(index, { category: String(v ?? '') })"
                />
              </UFormField>

              <UFormField label="Role">
                <UInput
                  :model-value="project.role"
                  placeholder="Full-Stack Software Engineer"
                  class="w-full"
                  @update:model-value="v => updateProject(index, { role: String(v ?? '') })"
                />
              </UFormField>

              <UFormField label="Collaborators (Optional)">
                <UInput
                  :model-value="project.contributors"
                  placeholder="Built in collaboration with..."
                  class="w-full"
                  @update:model-value="v => updateProject(index, { contributors: String(v ?? '') })"
                />
              </UFormField>

              <UFormField label="Project Date">
                <UInput
                  type="date"
                  :model-value="dateInputValue(project.date)"
                  class="w-full"
                  @update:model-value="v => updateProject(index, { date: String(v ?? '') })"
                />
              </UFormField>
            </div>

            <UFormField label="Description">
              <UTextarea
                :model-value="project.description"
                :rows="3"
                class="w-full"
                @update:model-value="v => updateProject(index, { description: String(v ?? '') })"
              />
            </UFormField>

            <UFormField label="Impact Summary">
              <UTextarea
                :model-value="project.impact"
                :rows="2"
                class="w-full"
                @update:model-value="v => updateProject(index, { impact: String(v ?? '') })"
              />
            </UFormField>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <UFormField label="Live URL">
                <UInput
                  :model-value="project.url"
                  placeholder="https://... or /products"
                  class="w-full"
                  @update:model-value="v => updateProject(index, { url: String(v ?? '') })"
                />
              </UFormField>

              <UFormField label="Secondary URL (Optional)">
                <UInput
                  :model-value="project.secondaryUrl"
                  placeholder="https://..."
                  class="w-full"
                  @update:model-value="v => updateProject(index, { secondaryUrl: String(v ?? '') })"
                />
              </UFormField>

              <UFormField label="Secondary Link Label">
                <UInput
                  :model-value="project.secondaryLabel"
                  placeholder="Ministry Site"
                  class="w-full"
                  @update:model-value="v => updateProject(index, { secondaryLabel: String(v ?? '') })"
                />
              </UFormField>

              <UFormField label="GitHub / Repo URL">
                <UInput
                  :model-value="project.repoUrl"
                  placeholder="https://github.com/..."
                  class="w-full"
                  @update:model-value="v => updateProject(index, { repoUrl: String(v ?? '') })"
                />
              </UFormField>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <UFormField
                label="Tags (comma-separated)"
                class="md:col-span-2"
              >
                <UInput
                  :model-value="(project.tags || []).join(', ')"
                  placeholder="EdTech, SaaS, Nuxt 4, Laravel"
                  class="w-full"
                  @update:model-value="v => updateTags(index, String(v ?? ''))"
                />
              </UFormField>

              <UFormField label="Show on Portfolio Homepage">
                <div class="flex items-center h-9 gap-2.5">
                  <USwitch
                    :model-value="project.featured !== false"
                    @update:model-value="v => updateProject(index, { featured: Boolean(v) })"
                  />
                  <span class="text-xs text-muted">
                    {{ project.featured !== false ? 'Featured on homepage' : 'Projects page only' }}
                  </span>
                </div>
              </UFormField>
            </div>

            <!-- Cover Image -->
            <div class="pt-2 border-t border-default/60">
              <ImageFieldEditor
                :model-value="project.image"
                :fit="project.fit || 'cover'"
                show-fit-toggle
                folder="projects"
                label="Cover Image"
                @update:model-value="url => updateProject(index, { image: url })"
                @update:fit="fit => updateProject(index, { fit })"
              />
            </div>

            <!-- Multi-Screenshot Gallery -->
            <div class="pt-2 border-t border-default/60 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h5 class="text-xs font-semibold text-highlighted">
                    Project Gallery Screenshots ({{ project.screenshots?.length || 0 }})
                  </h5>
                  <p class="text-[11px] text-muted">
                    Shown inside the lightbox modal when visitors click "View Case Study".
                  </p>
                </div>

                <label class="inline-flex">
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    class="hidden"
                    @change="e => uploadScreenshots(index, e)"
                  >
                  <UButton
                    as="span"
                    size="xs"
                    color="primary"
                    variant="soft"
                    icon="i-lucide-images"
                    :loading="uploadingGalleryIndex === index"
                    label="Upload Screenshots"
                    class="cursor-pointer"
                  />
                </label>
              </div>

              <div class="flex gap-2">
                <UInput
                  :model-value="newScreenshotUrl[index] || ''"
                  size="sm"
                  placeholder="Or paste screenshot URL (/assets/... or https://...)"
                  class="flex-1"
                  @update:model-value="v => newScreenshotUrl[index] = String(v ?? '')"
                  @keydown.enter.prevent="addScreenshotUrl(index)"
                />
                <UButton
                  size="sm"
                  color="neutral"
                  variant="outline"
                  label="Add URL"
                  @click="addScreenshotUrl(index)"
                />
              </div>

              <div
                v-if="project.screenshots?.length"
                class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
              >
                <div
                  v-for="(shot, shotIdx) in project.screenshots"
                  :key="`${shot}-${shotIdx}`"
                  class="border border-default rounded-lg overflow-hidden bg-elevated/30 flex flex-col"
                >
                  <div
                    class="aspect-[16/10] w-full overflow-hidden flex items-center justify-center"
                    :class="project.fit === 'contain' ? 'bg-[#262626]' : 'bg-muted'"
                  >
                    <img
                      :src="shot"
                      :alt="`Screenshot ${shotIdx + 1}`"
                      class="w-full h-full"
                      :class="project.fit === 'contain' ? 'object-contain p-1' : 'object-cover object-top'"
                    >
                  </div>
                  <div class="flex items-center justify-between gap-1 px-2 py-1.5 bg-default">
                    <span class="text-[11px] text-muted tabular-nums">#{{ shotIdx + 1 }}</span>
                    <div class="flex items-center gap-0.5">
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-star"
                        :title="'Set as cover'"
                        @click="updateProject(index, { image: shot })"
                      />
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-left"
                        :disabled="shotIdx === 0"
                        @click="moveScreenshot(index, shotIdx, -1)"
                      />
                      <UButton
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-arrow-right"
                        :disabled="shotIdx === project.screenshots.length - 1"
                        @click="moveScreenshot(index, shotIdx, 1)"
                      />
                      <UButton
                        size="xs"
                        color="error"
                        variant="ghost"
                        icon="i-lucide-trash-2"
                        @click="removeScreenshot(index, shotIdx)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UCard>
  </div>
</template>

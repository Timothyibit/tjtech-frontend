<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { PortfolioBlogSettings } from '~/types/portfolio'

interface ArticleSummary {
  id: number | string
  slug: string
  title: string
  excerpt?: string
  status?: string
  published_at?: string
  image?: string | { src?: string } | null
}

const props = defineProps<{
  modelValue: PortfolioBlogSettings
}>()

const emit = defineEmits<{
  'update:modelValue': [value: PortfolioBlogSettings]
}>()

const config = useRuntimeConfig()
const { getToken, headerName } = useSanctumToken()

const articles = ref<ArticleSummary[]>([])
const loadingArticles = ref(false)
const search = ref('')
const fetchError = ref('')

function patch(partial: Partial<PortfolioBlogSettings>) {
  emit('update:modelValue', { ...props.modelValue, ...partial })
}

function getArticleKey(article: ArticleSummary): string {
  return String(article.slug || article.id)
}

function getArticleImage(article: ArticleSummary): string {
  if (!article.image) return ''
  if (typeof article.image === 'string') return article.image
  return article.image.src || ''
}

function matchesSelected(article: ArticleSummary, key: string): boolean {
  return String(article.slug || '') === key || String(article.id ?? '') === key
}

const selectedIds = computed<string[]>(() => {
  return (props.modelValue.featuredArticleIds || []).map(id => String(id).trim()).filter(Boolean)
})

const selectedArticles = computed(() => {
  return selectedIds.value.map((key) => {
    const found = articles.value.find(a => matchesSelected(a, key))
    return {
      key,
      article: found || null
    }
  })
})

const filteredArticles = computed(() => {
  const q = search.value.trim().toLowerCase()
  const base = articles.value
  if (!q) return base
  return base.filter(a =>
    (a.title || '').toLowerCase().includes(q)
    || (a.excerpt || '').toLowerCase().includes(q)
    || (a.slug || '').toLowerCase().includes(q)
  )
})

function isSelected(article: ArticleSummary): boolean {
  return selectedIds.value.some(key => matchesSelected(article, key))
}

function toggleArticle(article: ArticleSummary) {
  const key = getArticleKey(article)
  const existing = [...selectedIds.value]
  const idx = existing.findIndex(item => matchesSelected(article, item))
  if (idx >= 0) {
    existing.splice(idx, 1)
  } else {
    existing.push(key)
  }
  patch({ featuredArticleIds: existing })
}

function moveSelected(index: number, delta: number) {
  const list = [...selectedIds.value]
  const target = index + delta
  if (target < 0 || target >= list.length) return
  const [moved] = list.splice(index, 1)
  if (moved) {
    list.splice(target, 0, moved)
    patch({ featuredArticleIds: list })
  }
}

function removeSelected(index: number) {
  const list = [...selectedIds.value]
  list.splice(index, 1)
  patch({ featuredArticleIds: list })
}

async function loadArticles() {
  loadingArticles.value = true
  fetchError.value = ''
  try {
    const token = getToken()
    const res = await $fetch<ArticleSummary[] | { data?: ArticleSummary[] }>(
      `${config.public.apiBaseUrl}/v1/admin/articles`,
      {
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          ...(token ? { [headerName]: token } : {})
        }
      }
    )
    articles.value = Array.isArray(res) ? res : (res?.data || [])
  } catch {
    try {
      const publicRes = await $fetch<ArticleSummary[]>(`${config.public.apiBaseUrl}/v1/articles`)
      articles.value = Array.isArray(publicRes) ? publicRes : []
    } catch {
      fetchError.value = 'Could not load articles from the backend right now.'
    }
  } finally {
    loadingArticles.value = false
  }
}

onMounted(loadArticles)
</script>

<template>
  <div class="space-y-6">
    <UCard>
      <template #header>
        <div class="space-y-0.5">
          <h3 class="text-base font-semibold text-highlighted">
            Insights & Blog Section Settings
          </h3>
          <p class="text-xs text-muted">
            Customize section headings and choose exactly which main blog articles appear on the portfolio homepage.
          </p>
        </div>
      </template>

      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField label="Section Title">
            <UInput
              :model-value="modelValue.title"
              class="w-full"
              @update:model-value="v => patch({ title: String(v ?? '') })"
            />
          </UFormField>

          <UFormField label="Maximum Posts Shown">
            <UInput
              type="number"
              :min="1"
              :max="12"
              :model-value="modelValue.maxPosts"
              class="w-full"
              @update:model-value="v => patch({ maxPosts: Math.max(1, Math.min(12, Number(v || 3))) })"
            />
          </UFormField>
        </div>

        <UFormField label="Section Description">
          <UTextarea
            :model-value="modelValue.description"
            :rows="2"
            class="w-full"
            @update:model-value="v => patch({ description: String(v ?? '') })"
          />
        </UFormField>

        <div class="flex items-center justify-between gap-4 p-3 rounded-lg bg-elevated/40 border border-default">
          <div>
            <p class="text-sm font-medium text-highlighted">
              Automatic fallback to latest published posts
            </p>
            <p class="text-xs text-muted">
              When no specific articles are pinned below, automatically show your newest published articles.
            </p>
          </div>
          <USwitch
            :model-value="modelValue.autoFallback !== false"
            @update:model-value="v => patch({ autoFallback: Boolean(v) })"
          />
        </div>
      </div>
    </UCard>

    <!-- Selected / Pinned Articles -->
    <UCard>
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 class="text-sm font-semibold text-highlighted">
              Pinned Articles on Portfolio ({{ selectedArticles.length }})
            </h4>
            <p class="text-xs text-muted">
              Displayed in this exact top-to-bottom order on /portfolio.
            </p>
          </div>
          <UButton
            v-if="selectedArticles.length > 0"
            size="xs"
            color="neutral"
            variant="ghost"
            label="Clear Selection"
            @click="patch({ featuredArticleIds: [] })"
          />
        </div>
      </template>

      <div
        v-if="selectedArticles.length === 0"
        class="text-xs text-muted border border-dashed border-default rounded-lg p-5 text-center"
      >
        No articles pinned yet. The portfolio will automatically display the latest {{ modelValue.maxPosts || 3 }} published articles.
        Pick articles from your main blog library below to curate manually.
      </div>

      <div
        v-else
        class="space-y-2"
      >
        <div
          v-for="(entry, index) in selectedArticles"
          :key="entry.key"
          class="flex items-center justify-between gap-3 p-3 rounded-lg border border-default bg-elevated/30"
        >
          <div class="flex items-center gap-3 min-w-0">
            <span class="text-xs font-semibold text-primary tabular-nums w-5 text-center">
              {{ index + 1 }}
            </span>
            <img
              v-if="entry.article && getArticleImage(entry.article)"
              :src="getArticleImage(entry.article)"
              :alt="entry.article.title"
              class="size-10 rounded object-cover border border-default shrink-0"
            >
            <div class="min-w-0">
              <p class="text-sm font-medium text-highlighted truncate">
                {{ entry.article ? entry.article.title : `Article: ${entry.key}` }}
              </p>
              <p class="text-[11px] text-muted truncate">
                {{ entry.article?.slug || entry.key }}
                <span v-if="entry.article?.status && entry.article.status !== 'published'"> · {{ entry.article.status }}</span>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1 shrink-0">
            <UButton
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-arrow-up"
              :disabled="index === 0"
              @click="moveSelected(index, -1)"
            />
            <UButton
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-arrow-down"
              :disabled="index === selectedArticles.length - 1"
              @click="moveSelected(index, 1)"
            />
            <UButton
              size="xs"
              color="error"
              variant="ghost"
              icon="i-lucide-x"
              @click="removeSelected(index)"
            />
          </div>
        </div>
      </div>
    </UCard>

    <!-- Main Blog Library Picker -->
    <UCard>
      <template #header>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 class="text-sm font-semibold text-highlighted">
              Pick From Main Blog Articles
            </h4>
            <p class="text-xs text-muted">
              Only published articles are shown publicly on the portfolio.
            </p>
          </div>
          <div class="flex items-center gap-2">
            <UInput
              v-model="search"
              size="sm"
              icon="i-lucide-search"
              placeholder="Search articles..."
              class="w-full sm:w-56"
            />
            <UButton
              size="sm"
              color="neutral"
              variant="outline"
              icon="i-lucide-refresh-cw"
              :loading="loadingArticles"
              @click="loadArticles"
            />
          </div>
        </div>
      </template>

      <UAlert
        v-if="fetchError"
        color="warning"
        variant="subtle"
        :title="fetchError"
        class="mb-4"
      />

      <div
        v-if="loadingArticles"
        class="py-8 flex items-center justify-center gap-2 text-sm text-muted"
      >
        <UIcon
          name="i-lucide-loader-circle"
          class="size-5 animate-spin text-primary"
        />
        Loading articles...
      </div>

      <div
        v-else-if="filteredArticles.length === 0"
        class="py-8 text-center text-sm text-muted"
      >
        No matching articles found.
      </div>

      <div
        v-else
        class="grid grid-cols-1 md:grid-cols-2 gap-3"
      >
        <button
          v-for="article in filteredArticles"
          :key="article.id"
          type="button"
          class="text-left p-3 rounded-lg border transition-all flex items-start gap-3 cursor-pointer"
          :class="isSelected(article)
            ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
            : 'border-default hover:bg-elevated/50'"
          @click="toggleArticle(article)"
        >
          <div class="size-14 rounded-md overflow-hidden border border-default bg-muted shrink-0 flex items-center justify-center">
            <img
              v-if="getArticleImage(article)"
              :src="getArticleImage(article)"
              :alt="article.title"
              class="w-full h-full object-cover"
            >
            <UIcon
              v-else
              name="i-lucide-file-text"
              class="size-5 text-muted"
            />
          </div>

          <div class="flex-1 min-w-0 space-y-1">
            <div class="flex items-start justify-between gap-2">
              <p class="text-sm font-medium text-highlighted line-clamp-1">
                {{ article.title }}
              </p>
              <UIcon
                :name="isSelected(article) ? 'i-lucide-check-circle-2' : 'i-lucide-circle-plus'"
                class="size-4 shrink-0 mt-0.5"
                :class="isSelected(article) ? 'text-primary' : 'text-muted'"
              />
            </div>
            <p
              v-if="article.excerpt"
              class="text-xs text-muted line-clamp-2"
            >
              {{ article.excerpt }}
            </p>
            <div class="flex items-center gap-2 pt-0.5">
              <UBadge
                :color="!article.status || article.status === 'published' ? 'success' : 'neutral'"
                variant="subtle"
                size="xs"
              >
                {{ article.status || 'published' }}
              </UBadge>
              <span
                v-if="article.published_at"
                class="text-[11px] text-muted tabular-nums"
              >
                {{ new Date(article.published_at).toLocaleDateString() }}
              </span>
            </div>
          </div>
        </button>
      </div>
    </UCard>
  </div>
</template>

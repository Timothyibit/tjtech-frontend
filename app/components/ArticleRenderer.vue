<script setup lang="ts">
interface Block {
  id: string
  type: string
  content: any
}

defineProps<{
  blocks: Block[]
}>()

const parseCSV = (csvStr: string) => {
  if (!csvStr) return []
  return csvStr.split('\n').map(row => row.split(',').map(cell => cell.trim()))
}

const formatAbsoluteUrl = (url: string) => {
  if (!url) return '#'
  if (/^https?:\/\//i.test(url)) return url
  return `https://${url}`
}

// Dynamically generate the flex basis to show 1, 2, or 3 images side-by-side
const getCarouselItemClass = (columns: string) => {
  switch(columns) {
    case '3': return 'basis-full sm:basis-1/2 md:basis-1/3 snap-start'
    case '2': return 'basis-full sm:basis-1/2 snap-start'
    case '1':
    default: return 'basis-full w-full snap-start'
  }
}
</script>

<template>
  <div class="article-content space-y-12 py-8">
    <div v-for="block in blocks" :key="block.id">
      
      <div v-if="block.type === 'rich-text'" class="prose dark:prose-invert max-w-none">
        <MDC :value="block.content" />
      </div>

      <div v-else-if="block.type === 'hero'" class="my-8">
        <img :src="block.content.image_url" :alt="block.content.headline" class="w-full h-auto object-cover rounded-2xl shadow-lg max-h-[600px]" />
        <h2 v-if="block.content.headline" class="text-3xl sm:text-4xl font-bold mt-6 text-gray-900 dark:text-white">
          {{ block.content.headline }}
        </h2>
      </div>

      <blockquote v-else-if="block.type === 'quote'" class="border-l-4 border-primary-500 bg-primary-50/50 dark:bg-primary-900/20 p-6 rounded-r-2xl my-8 shadow-sm">
        <div class="italic text-xl sm:text-2xl text-gray-800 dark:text-gray-200 prose dark:prose-invert">
          <MDC :value="block.content.text" />
        </div>
        <footer v-if="block.content.author" class="text-base font-semibold mt-4 text-primary-600 dark:text-primary-400">
          — {{ block.content.author }}
        </footer>
      </blockquote>

      <div v-else-if="block.type === 'image'" class="my-8">
        <img :src="block.content.url" :alt="block.content.alt" class="w-full h-auto rounded-xl shadow-md" />
        <p v-if="block.content.alt" class="text-center text-sm text-gray-500 mt-2">{{ block.content.alt }}</p>
      </div>

      <div v-else-if="block.type === 'callout'" :class="{
        'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300': block.content.type === 'info',
        'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-300': block.content.type === 'warning',
        'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300': block.content.type === 'success'
      }" class="p-6 rounded-xl border flex gap-4 items-start my-8">
        <UIcon v-if="block.content.type === 'info'" name="i-heroicons-information-circle" class="w-6 h-6 shrink-0 mt-0.5" />
        <UIcon v-if="block.content.type === 'warning'" name="i-heroicons-exclamation-triangle" class="w-6 h-6 shrink-0 mt-0.5" />
        <UIcon v-if="block.content.type === 'success'" name="i-heroicons-check-circle" class="w-6 h-6 shrink-0 mt-0.5" />
        <div class="text-base font-medium prose prose-sm dark:prose-invert">
          <MDC :value="block.content.text" />
        </div>
      </div>

      <hr v-else-if="block.type === 'divider'" 
          :class="block.content.style === 'dashed' ? 'border-dashed' : 'border-solid'" 
          class="my-12 border-t-2 border-gray-200 dark:border-gray-800" />

      <div v-else-if="block.type === 'split-layout'" :class="[
        'grid grid-cols-1 lg:grid-cols-2 gap-8 my-12',
        block.content.align === 'start' ? 'items-start' : block.content.align === 'end' ? 'items-end' : 'items-center'
      ]">
        <div :class="block.content.layout === 'image-right' ? 'order-1 lg:order-2' : 'order-1'">
          <img :src="block.content.image_url" class="rounded-xl shadow-md w-full h-auto object-cover" alt="Split layout content" />
        </div>
        <div :class="block.content.layout === 'image-right' ? 'order-2 lg:order-1' : 'order-2'" class="prose dark:prose-invert max-w-none">
          <MDC :value="block.content.text" />
        </div>
      </div>

      <div v-else-if="block.type === 'gallery'" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 my-8">
        <div v-for="(img, idx) in block.content.images" :key="idx" class="relative group aspect-square">
          <img :src="img.url" :alt="img.alt" class="absolute inset-0 w-full h-full object-cover rounded-xl shadow-sm transition-transform duration-300 group-hover:scale-[1.02]" />
        </div>
      </div>

      <!-- UPGRADED CAROUSEL: Now flows horizontally based on "Images per View" -->
      <div v-else-if="block.type === 'carousel'" class="my-12">
        <div class="flex items-center justify-center gap-2 mb-3 px-1 text-sm font-medium text-gray-500 dark:text-gray-400">
          <UIcon name="i-heroicons-arrows-right-left" class="w-4 h-4" />
          <span>Swipe or click arrows to view gallery</span>
        </div>
        
        <div :class="[
          'relative mb-8 mx-auto',
          block.content.settings?.size === 'small' ? 'max-w-3xl' : 
          block.content.settings?.size === 'large' ? 'max-w-none' : 'max-w-5xl'
        ]">
          <UCarousel 
            :items="block.content.images" 
            v-slot="{ item }" 
            :arrows="block.content.settings?.arrows ?? true" 
            :indicators="block.content.settings?.indicators ?? true"
            :ui="{ 
              item: getCarouselItemClass(block.content.settings?.columns),
              indicators: { wrapper: 'absolute -bottom-8 justify-center gap-2' }
            }" 
            class="w-full"
          >
            <div class="px-2 w-full">
              <!-- Aspect Ratio Box -->
              <div :class="[
                'w-full relative bg-gray-100 dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700',
                block.content.settings?.ratio === 'square' ? 'aspect-square' : 
                block.content.settings?.ratio === 'classic' ? 'aspect-[4/3]' : 'aspect-video',
                block.content.settings?.size === 'small' ? 'max-h-[300px] sm:max-h-[400px]' : 
                block.content.settings?.size === 'large' ? 'max-h-[500px] sm:max-h-[800px]' : 'max-h-[400px] sm:max-h-[600px]'
              ]">
                <img 
                  :src="item.url" 
                  :alt="item.alt" 
                  class="w-full h-full object-cover select-none cursor-grab active:cursor-grabbing" 
                  draggable="false" 
                />
                <div v-if="item.alt" class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 sm:p-6 pt-12 text-white pointer-events-none">
                  <p class="text-sm md:text-base font-medium tracking-wide">{{ item.alt }}</p>
                </div>
              </div>
            </div>
          </UCarousel>
        </div>
      </div>

      <div v-else-if="block.type === 'timeline'" class="relative border-l-2 border-primary-200 dark:border-primary-800 ml-4 space-y-8 my-12">
        <div v-for="(step, idx) in block.content.steps" :key="idx" class="relative pl-8">
          <span class="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-primary-500 ring-4 ring-white dark:ring-gray-900"></span>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-1">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white">{{ step.title }}</h3>
            <span v-if="step.date" class="text-sm font-medium text-primary-600 dark:text-primary-400">{{ step.date }}</span>
          </div>
          <div class="text-gray-600 dark:text-gray-400 prose prose-sm dark:prose-invert">
            <MDC :value="step.description" />
          </div>
        </div>
      </div>

      <div v-else-if="block.type === 'faq'" class="space-y-4 my-10">
        <details v-for="(faq, idx) in block.content.questions" :key="idx" class="group bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 open:bg-white dark:open:bg-gray-800 transition-colors">
          <summary class="flex items-center justify-between cursor-pointer p-5 font-semibold text-gray-900 dark:text-white marker:content-none">
            {{ faq.q }}
            <UIcon name="i-heroicons-chevron-down" class="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180" />
          </summary>
          <div class="px-5 pb-5 text-gray-600 dark:text-gray-300 prose prose-sm dark:prose-invert max-w-none">
            <MDC :value="faq.a" />
          </div>
        </details>
      </div>

      <div v-else-if="block.type === 'code'" class="my-8 rounded-xl overflow-hidden shadow-lg bg-gray-900">
        <div class="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
          <span class="text-xs font-mono text-gray-400 uppercase">{{ block.content.language }}</span>
        </div>
        <pre class="p-4 text-sm font-mono text-gray-100 overflow-x-auto whitespace-pre-wrap"><code>{{ block.content.code }}</code></pre>
      </div>

      <div v-else-if="block.type === 'cta'" class="bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 rounded-2xl p-8 sm:p-12 text-center my-12">
        <h3 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">{{ block.content.headline }}</h3>
        <UButton :to="formatAbsoluteUrl(block.content.url)" size="xl" color="primary" target="_blank">
          {{ block.content.button_text }}
        </UButton>
      </div>

      <div v-else-if="block.type === 'table'" class="overflow-x-auto my-8 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm">
        <table class="w-full text-left text-sm">
          <thead class="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-semibold border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th v-for="(header, hIdx) in parseCSV(block.content.csvData)[0]" :key="hIdx" class="px-6 py-4">{{ header }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300">
            <tr v-for="(row, rIdx) in parseCSV(block.content.csvData).slice(1)" :key="rIdx">
              <td v-for="(cell, cIdx) in row" :key="cIdx" class="px-6 py-4">{{ cell }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else-if="block.type === 'video'" class="my-8 aspect-video w-full rounded-2xl overflow-hidden shadow-lg bg-gray-900">
        <iframe v-if="block.content.platform === 'youtube'" 
                :src="`https://www.youtube.com/embed/${block.content.url.includes('v=') ? block.content.url.split('v=')[1].split('&')[0] : block.content.url.split('/').pop()}`" 
                class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        <div v-else class="w-full h-full flex items-center justify-center text-gray-500">Video source: {{ block.content.url }}</div>
      </div>

      <div v-else-if="block.type === 'tabs'" class="my-10">
        <UTabs :items="block.content.tabs" class="w-full">
          <template #item="{ item }">
            <div class="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl mt-2 shadow-sm">
              <div class="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
                <MDC :value="item.content" />
              </div>
            </div>
          </template>
        </UTabs>
      </div>

      <div v-else-if="block.type === 'paragraph'" class="prose dark:prose-invert max-w-none">
        <p>{{ Array.isArray(block.children) ? block.children.map((c: any) => c.text).join('') : block.content }}</p>
      </div>

      <div v-else-if="block.type === 'heading'" class="prose dark:prose-invert max-w-none">
        <h3>{{ Array.isArray(block.children) ? block.children.map((c: any) => c.text).join('') : block.content }}</h3>
      </div>

      <div v-else class="prose dark:prose-invert max-w-none">
        <MDC v-if="typeof block.content === 'string'" :value="block.content" />
      </div>

    </div>
  </div>
</template>
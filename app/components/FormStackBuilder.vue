<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRuntimeConfig } from '#app'

type BlockType = 
  | 'rich-text' | 'quote' | 'callout' | 'divider' 
  | 'hero' | 'image' | 'carousel' | 'gallery' | 'video' 
  | 'split-layout' | 'tabs' | 'table' | 'timeline' 
  | 'code' | 'faq' | 'cta'

interface Block {
  id: string
  type: BlockType
  content: any
}

const props = defineProps<{
  modelValue: Block[]
}>()

const emit = defineEmits(['update:modelValue'])
const config = useRuntimeConfig()
const isUploading = ref(false)

// Native programmatic uploader for Cloudflare R2
// Native programmatic uploader for Cloudflare R2
const triggerUpload = (callback: (url: string) => void) => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/jpeg,image/png,image/webp,image/gif'
  
  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    isUploading.value = true
    const formData = new FormData()
    formData.append('image', file)

    // 1. Extract the authentication token
    const token = useCookie('auth_token')

    try {
      const response = await $fetch<{ status: string, url: string }>(`${config.public.apiBaseUrl}/v1/storage/article-image`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          // 2. Inject the Authorization header securely
          ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {})
        },
        credentials: 'include' 
      })
      
      if (response && response.url) {
        callback(response.url)
      }
    } catch (error) {
      console.error('R2 Upload failed:', error)
      alert('Failed to upload image. Ensure you are logged in and the image is under 10MB.')
    } finally {
      isUploading.value = false
    }
  }
  
  input.click()
}

const normalizeBlocks = (incomingBlocks: any[]) => {
  return incomingBlocks.map(block => {
    if (block.type === 'carousel') {
      if (!block.content.settings) {
        block.content.settings = { ratio: 'video', size: 'default', columns: '1', arrows: true, indicators: true }
      } else {
        if (!block.content.settings.size) block.content.settings.size = 'default'
        if (!block.content.settings.columns) block.content.settings.columns = '1'
      }
    }
    if (block.type === 'split-layout' && !block.content.align) {
      block.content.align = 'center'
    }
    return block
  })
}

const blocks = ref<Block[]>(
  Array.isArray(props.modelValue) ? normalizeBlocks(JSON.parse(JSON.stringify(props.modelValue))) : []
)

const emitUpdate = () => {
  emit('update:modelValue', JSON.parse(JSON.stringify(blocks.value)))
}

watch(blocks, () => emitUpdate(), { deep: true })

watch(() => props.modelValue, (newVal) => {
  if (JSON.stringify(newVal) !== JSON.stringify(blocks.value)) {
    blocks.value = Array.isArray(newVal) ? normalizeBlocks(JSON.parse(JSON.stringify(newVal))) : []
  }
}, { deep: true })

const generateId = () => Math.random().toString(36).substring(2, 9)

const getDefaultContent = (type: BlockType) => {
  switch(type) {
    case 'hero': return { headline: '', image_url: '', layout: 'centered' }
    case 'image': return { url: '', alt: '', style: 'contained' }
    case 'quote': return { text: '', author: '' }
    case 'callout': return { type: 'info', text: '' }
    case 'divider': return { style: 'solid' }
    case 'carousel': return { 
        images: [{ url: '', alt: '' }],
        settings: { ratio: 'video', size: 'default', columns: '1', arrows: true, indicators: true }
      }
    case 'gallery': return { images: [{ url: '', alt: '' }] }
    case 'video': return { url: '', platform: 'youtube' }
    case 'split-layout': return { layout: 'image-left', align: 'center', text: '', image_url: '' }
    case 'tabs': return { tabs: [{ label: 'Tab 1', content: '' }] }
    case 'table': return { csvData: 'Feature, Free Plan, Pro Plan\nUsers, 1, Unlimited' }
    case 'timeline': return { steps: [{ title: '', description: '', date: '' }] }
    case 'code': return { language: 'javascript', code: '' }
    case 'faq': return { questions: [{ q: '', a: '' }] }
    case 'cta': return { headline: '', button_text: '', url: '' }
    case 'rich-text': 
    default: return ''
  }
}

const addBlock = (type: BlockType, index: number) => {
  const newBlock: Block = { id: generateId(), type, content: getDefaultContent(type) }
  blocks.value.splice(index + 1, 0, newBlock)
}

const removeBlock = (index: number) => blocks.value.splice(index, 1)

const moveBlock = (index: number, direction: 'up' | 'down') => {
  if (direction === 'up' && index > 0) {
    const temp = blocks.value[index]
    blocks.value[index] = blocks.value[index - 1]
    blocks.value[index - 1] = temp
  } else if (direction === 'down' && index < blocks.value.length - 1) {
    const temp = blocks.value[index]
    blocks.value[index] = blocks.value[index + 1]
    blocks.value[index + 1] = temp
  }
}

const allBlockTypes = [
  { type: 'rich-text', label: 'Rich Text', icon: 'i-heroicons-document-text' },
  { type: 'quote', label: 'Pull Quote', icon: 'i-heroicons-chat-bubble-bottom-center-text' },
  { type: 'callout', label: 'Callout Box', icon: 'i-heroicons-information-circle' },
  { type: 'divider', label: 'Section Divider', icon: 'i-heroicons-minus' },
  { type: 'hero', label: 'Hero Image', icon: 'i-heroicons-window' },
  { type: 'image', label: 'Single Image', icon: 'i-heroicons-photo' },
  { type: 'carousel', label: 'Image Carousel', icon: 'i-heroicons-view-columns' },
  { type: 'gallery', label: 'Masonry Gallery', icon: 'i-heroicons-squares-2x2' },
  { type: 'video', label: 'Video Player', icon: 'i-heroicons-play-circle' },
  { type: 'split-layout', label: '50/50 Split Layout', icon: 'i-heroicons-square-2-stack' },
  { type: 'tabs', label: 'Interactive Tabs', icon: 'i-heroicons-square-3-stack-3d' },
  { type: 'table', label: 'Data Table', icon: 'i-heroicons-table-cells' },
  { type: 'timeline', label: 'Timeline / Steps', icon: 'i-heroicons-clock' },
  { type: 'code', label: 'Code Snippet', icon: 'i-heroicons-command-line' },
  { type: 'faq', label: 'Accordion / FAQ', icon: 'i-heroicons-question-mark-circle' },
  { type: 'cta', label: 'Call to Action (CTA)', icon: 'i-heroicons-cursor-arrow-rays' }
]

const selectBlockOptions = allBlockTypes.map(b => ({ label: b.label, value: b.type }))
const selectedBlockType = ref<BlockType>('rich-text')

const addArrayItem = (blockIndex: number, field: string, defaultItem: any) => blocks.value[blockIndex].content[field].push(defaultItem)
const removeArrayItem = (blockIndex: number, field: string, itemIndex: number) => blocks.value[blockIndex].content[field].splice(itemIndex, 1)
</script>

<template>
  <div class="space-y-6">
    
    <div v-if="blocks.length === 0" class="flex flex-col items-center justify-center p-8 sm:p-12 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50">
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-4 text-center">Start building your article layout</p>
      
      <div class="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
        <USelect v-model="selectedBlockType" :items="selectBlockOptions" size="md" class="w-full sm:w-48" />
        <UButton color="primary" icon="i-heroicons-plus" label="Add First Block" class="w-full sm:w-auto justify-center" @click="addBlock(selectedBlockType, -1)" />
      </div>
    </div>

    <div v-for="(block, index) in blocks" :key="block.id" class="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 shadow-sm transition-all duration-200 focus-within:ring-1 focus-within:ring-primary-500">
      
      <div class="flex items-center justify-between px-3 sm:px-4 py-3 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-700 rounded-t-xl">
        <div class="flex items-center gap-2">
          <UIcon :name="allBlockTypes.find(t => t.type === block.type)?.icon || 'i-heroicons-cube'" class="w-4 h-4 text-gray-500" />
          <span class="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 truncate">
            {{ allBlockTypes.find(t => t.type === block.type)?.label || block.type }}
          </span>
        </div>
        
        <div class="flex items-center gap-1 shrink-0">
          <UButton size="2xs" color="gray" variant="ghost" icon="i-heroicons-arrow-up" :disabled="index === 0" @click="moveBlock(index, 'up')" />
          <UButton size="2xs" color="gray" variant="ghost" icon="i-heroicons-arrow-down" :disabled="index === blocks.length - 1" @click="moveBlock(index, 'down')" />
          <UButton size="2xs" color="red" variant="ghost" icon="i-heroicons-trash" @click="removeBlock(index)" />
        </div>
      </div>

      <div class="p-4 sm:p-6 w-full space-y-6">
        
        <div v-if="block.type === 'rich-text'">
          <UFormField label="Content Body">
            <AdminTipTapEditor v-model="block.content" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'quote'" class="space-y-4">
          <UFormField label="Pull Quote">
            <AdminTipTapEditor v-model="block.content.text" />
          </UFormField>
          <UFormField label="Attribution / Author">
            <UInput v-model="block.content.author" placeholder="John Doe" size="lg" class="w-full md:w-1/2" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'callout'" class="space-y-4">
          <UFormField label="Callout Type">
            <USelect v-model="block.content.type" :items="[{label: 'Information', value: 'info'}, {label: 'Warning', value: 'warning'}, {label: 'Success', value: 'success'}]" size="lg" class="w-full md:w-1/2" />
          </UFormField>
          <UFormField label="Message">
            <AdminTipTapEditor v-model="block.content.text" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'divider'">
          <UFormField label="Divider Style">
            <USelect v-model="block.content.style" :items="[{label: 'Solid Line', value: 'solid'}, {label: 'Dashed Line', value: 'dashed'}]" size="lg" class="w-full md:w-1/2" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'hero'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="space-y-4">
            <UFormField label="Headline">
              <UInput v-model="block.content.headline" placeholder="Main section title..." size="lg" class="w-full" />
            </UFormField>
            <UFormField label="Layout Style">
              <USelect v-model="block.content.layout" :items="[{label: 'Centered', value: 'centered'}, {label: 'Split Left', value: 'split-left'}, {label: 'Split Right', value: 'split-right'}]" size="lg" class="w-full" />
            </UFormField>
          </div>
          <UFormField label="Cover Image URL">
            <div class="flex gap-2 w-full">
              <UInput v-model="block.content.image_url" placeholder="https://..." icon="i-heroicons-photo" size="lg" class="flex-1" />
              <UButton icon="i-heroicons-cloud-arrow-up" color="white" size="lg" @click="triggerUpload((url) => block.content.image_url = url)" :loading="isUploading" title="Upload to Cloudflare R2" />
            </div>
          </UFormField>
        </div>

        <div v-else-if="block.type === 'image'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <UFormField label="Image URL">
            <div class="flex gap-2 w-full">
              <UInput v-model="block.content.url" placeholder="https://..." size="lg" class="flex-1" />
              <UButton icon="i-heroicons-cloud-arrow-up" color="white" size="lg" @click="triggerUpload((url) => block.content.url = url)" :loading="isUploading" title="Upload to Cloudflare R2" />
            </div>
          </UFormField>
          <UFormField label="Alt Text (SEO)">
            <UInput v-model="block.content.alt" placeholder="Describe the image..." size="lg" class="w-full" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'carousel'" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
            <UFormField label="Aspect Ratio">
              <USelect v-model="block.content.settings.ratio" :items="[{label: 'Landscape (16:9)', value: 'video'}, {label: 'Square (1:1)', value: 'square'}, {label: 'Classic (4:3)', value: 'classic'}]" class="w-full" />
            </UFormField>
            <UFormField label="Display Size">
              <USelect v-model="block.content.settings.size" :items="[{label: 'Small / Compact', value: 'small'}, {label: 'Default / Medium', value: 'default'}, {label: 'Large / Full Width', value: 'large'}]" class="w-full" />
            </UFormField>
            <UFormField label="Images per View">
              <USelect v-model="block.content.settings.columns" :items="[{label: '1 (Single Slide)', value: '1'}, {label: '2 (Split Flow)', value: '2'}, {label: '3 (Gallery Flow)', value: '3'}]" class="w-full" />
            </UFormField>
            
            <div class="flex flex-col gap-4 justify-center pt-2 lg:col-span-2 pl-2">
              <UCheckbox v-model="block.content.settings.arrows" label="Show Nav Arrows" />
              <UCheckbox v-model="block.content.settings.indicators" label="Show Dot Indicators" />
            </div>
          </div>

          <div v-for="(img, imgIndex) in block.content.images" :key="imgIndex" class="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div class="flex-1 w-full space-y-4">
              <div class="flex gap-2 w-full">
                <UInput v-model="img.url" placeholder="Image URL (https://...)" size="md" class="flex-1" />
                <UButton icon="i-heroicons-cloud-arrow-up" color="white" size="md" @click="triggerUpload((url) => img.url = url)" :loading="isUploading" title="Upload to Cloudflare R2" />
              </div>
              <UInput v-model="img.alt" placeholder="Alt text..." size="md" class="w-full" />
            </div>
            <UButton color="red" variant="soft" icon="i-heroicons-x-mark" @click="removeArrayItem(index, 'images', imgIndex)" :disabled="block.content.images.length === 1" />
          </div>
          <UButton color="gray" variant="solid" icon="i-heroicons-plus" label="Add Slide" @click="addArrayItem(index, 'images', { url: '', alt: '' })" />
        </div>

        <div v-else-if="block.type === 'gallery'" class="space-y-4">
          <div v-for="(img, imgIndex) in block.content.images" :key="imgIndex" class="flex flex-col sm:flex-row items-start gap-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div class="flex-1 w-full space-y-4">
              <div class="flex gap-2 w-full">
                <UInput v-model="img.url" placeholder="Image URL (https://...)" size="md" class="flex-1" />
                <UButton icon="i-heroicons-cloud-arrow-up" color="white" size="md" @click="triggerUpload((url) => img.url = url)" :loading="isUploading" title="Upload to Cloudflare R2" />
              </div>
              <UInput v-model="img.alt" placeholder="Alt text..." size="md" class="w-full" />
            </div>
            <UButton color="red" variant="soft" icon="i-heroicons-x-mark" class="w-full sm:w-auto justify-center" @click="removeArrayItem(index, 'images', imgIndex)" :disabled="block.content.images.length === 1" />
          </div>
          <UButton color="gray" variant="solid" icon="i-heroicons-plus" label="Add Image" class="w-full sm:w-auto justify-center" @click="addArrayItem(index, 'images', { url: '', alt: '' })" />
        </div>

        <div v-else-if="block.type === 'video'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <UFormField label="Video URL / ID">
            <UInput v-model="block.content.url" placeholder="e.g., dQw4w9WgXcQ" size="lg" class="w-full" />
          </UFormField>
          <UFormField label="Hosting Platform">
            <USelect v-model="block.content.platform" :items="[{label: 'YouTube', value: 'youtube'}, {label: 'Vimeo', value: 'vimeo'}, {label: 'Cloudflare R2 (MP4)', value: 'r2'}]" size="lg" class="w-full" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'split-layout'" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <UFormField label="Image Alignment">
              <USelect v-model="block.content.layout" :items="[{label: 'Image Left', value: 'image-left'}, {label: 'Image Right', value: 'image-right'}]" size="lg" class="w-full" />
            </UFormField>
            <UFormField label="Vertical Alignment">
              <USelect v-model="block.content.align" :items="[{label: 'Top', value: 'start'}, {label: 'Middle', value: 'center'}, {label: 'Bottom', value: 'end'}]" size="lg" class="w-full" />
            </UFormField>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <UFormField label="Image URL">
              <div class="flex gap-2 w-full">
                <UInput v-model="block.content.image_url" placeholder="https://..." icon="i-heroicons-photo" size="lg" class="flex-1" />
                <UButton icon="i-heroicons-cloud-arrow-up" color="white" size="lg" @click="triggerUpload((url) => block.content.image_url = url)" :loading="isUploading" title="Upload to Cloudflare R2" />
              </div>
            </UFormField>
            <UFormField label="Text Content">
              <AdminTipTapEditor v-model="block.content.text" />
            </UFormField>
          </div>
        </div>

        <div v-else-if="block.type === 'tabs'" class="space-y-4">
          <div v-for="(tab, tabIndex) in block.content.tabs" :key="tabIndex" class="flex flex-col sm:flex-row items-start gap-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div class="flex-1 w-full space-y-4">
              <UInput v-model="tab.label" placeholder="Tab Title (e.g., Features)" size="md" class="w-full font-semibold" />
              <AdminTipTapEditor v-model="tab.content" />
            </div>
            <UButton color="red" variant="soft" icon="i-heroicons-x-mark" class="w-full sm:w-auto justify-center" @click="removeArrayItem(index, 'tabs', tabIndex)" :disabled="block.content.tabs.length === 1" />
          </div>
          <UButton color="gray" variant="solid" icon="i-heroicons-plus" label="Add Tab" class="w-full sm:w-auto justify-center" @click="addArrayItem(index, 'tabs', { label: '', content: '' })" />
        </div>

        <div v-else-if="block.type === 'table'">
          <UFormField label="Table Data (CSV Format)" help="Enter your table data separated by commas. Each new line is a new row.">
            <UTextarea v-model="block.content.csvData" placeholder="Feature, Free Plan, Pro Plan&#10;Users, 1, Unlimited" :rows="5" class="w-full font-mono text-sm" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'timeline'" class="space-y-4">
          <div v-for="(step, stepIndex) in block.content.steps" :key="stepIndex" class="flex flex-col sm:flex-row items-start gap-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div class="flex-1 w-full space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <UInput v-model="step.title" placeholder="Step Title" size="md" class="w-full font-semibold" />
                <UInput v-model="step.date" placeholder="Date / Timeline (Optional)" size="md" class="w-full" />
              </div>
              <AdminTipTapEditor v-model="step.description" />
            </div>
            <UButton color="red" variant="soft" icon="i-heroicons-x-mark" class="w-full sm:w-auto justify-center" @click="removeArrayItem(index, 'steps', stepIndex)" :disabled="block.content.steps.length === 1" />
          </div>
          <UButton color="gray" variant="solid" icon="i-heroicons-plus" label="Add Step" class="w-full sm:w-auto justify-center" @click="addArrayItem(index, 'steps', { title: '', description: '', date: '' })" />
        </div>

        <div v-else-if="block.type === 'code'" class="space-y-4">
          <UFormField label="Programming Language">
            <USelect v-model="block.content.language" :items="[{label: 'JavaScript/TS', value: 'javascript'}, {label: 'PHP / Laravel', value: 'php'}, {label: 'Vue / HTML', value: 'vue'}, {label: 'CSS', value: 'css'}, {label: 'Bash / Terminal', value: 'bash'}]" size="lg" class="w-full md:w-1/3" />
          </UFormField>
          <UFormField label="Code Block">
            <UTextarea v-model="block.content.code" placeholder="console.log('Hello World');" :rows="6" class="w-full font-mono text-sm bg-gray-900 text-gray-100 dark:bg-black p-4 rounded-lg" />
          </UFormField>
        </div>

        <div v-else-if="block.type === 'faq'" class="space-y-4">
          <div v-for="(faq, faqIndex) in block.content.questions" :key="faqIndex" class="flex flex-col sm:flex-row items-start gap-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div class="flex-1 w-full space-y-4">
              <UInput v-model="faq.q" placeholder="Question?" size="md" class="w-full font-semibold" />
              <AdminTipTapEditor v-model="faq.a" />
            </div>
            <UButton color="red" variant="soft" icon="i-heroicons-x-mark" class="w-full sm:w-auto justify-center" @click="removeArrayItem(index, 'questions', faqIndex)" :disabled="block.content.questions.length === 1" />
          </div>
          <UButton color="gray" variant="solid" icon="i-heroicons-plus" label="Add Question" class="w-full sm:w-auto justify-center" @click="addArrayItem(index, 'questions', { q: '', a: '' })" />
        </div>

        <div v-else-if="block.type === 'cta'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-4">
            <UFormField label="CTA Headline">
              <UInput v-model="block.content.headline" placeholder="Ready to get started?" size="lg" class="w-full" />
            </UFormField>
            <UFormField label="Button Text">
              <UInput v-model="block.content.button_text" placeholder="Sign Up Now" size="lg" class="w-full" />
            </UFormField>
          </div>
          <UFormField label="Destination URL">
            <UInput v-model="block.content.url" placeholder="www.google.com" icon="i-heroicons-link" size="lg" class="w-full" />
          </UFormField>
        </div>

      </div>
    </div>

    <div v-if="blocks.length > 0" class="flex justify-center pt-4 pb-8">
      <div class="flex flex-col sm:flex-row items-center gap-2 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 w-full sm:w-auto">
        <USelect v-model="selectedBlockType" :items="selectBlockOptions" size="md" class="w-full sm:w-48" />
        <UButton color="primary" variant="soft" icon="i-heroicons-plus" label="Add Block" class="w-full sm:w-auto justify-center" @click="addBlock(selectedBlockType, blocks.length - 1)" />
      </div>
    </div>

  </div>
</template>
<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { Markdown } from 'tiptap-markdown'
import { watch } from 'vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits(['update:modelValue'])

const editor = useEditor({
  content: props.modelValue || '',
  extensions: [
    StarterKit,
    Markdown,
  ],
  editorProps: {
    attributes: {
      class: 'focus:outline-none w-full min-h-[150px] p-4 text-gray-900 dark:text-gray-100',
    },
  },
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.storage.markdown.getMarkdown())
  },
})

// Sync updates from the parent safely
watch(() => props.modelValue, (value) => {
  if (!editor.value) return
  const safeValue = value || ''
  const isSame = editor.value.storage.markdown.getMarkdown() === safeValue
  if (isSame) return
  editor.value.commands.setContent(safeValue, false)
})
</script>

<template>
  <div class="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden flex flex-col w-full shadow-sm bg-white dark:bg-gray-900">
    
    <!-- Toolbar -->
    <div v-if="editor" class="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 w-full">
      <!-- Typography -->
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-h2" @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('heading', { level: 2 }) }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-h3" @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('heading', { level: 3 }) }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-bold" @click="editor?.chain().focus().toggleBold().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('bold') }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-italic" @click="editor?.chain().focus().toggleItalic().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('italic') }" />
      
      <div class="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-1 hidden sm:block"></div>
      
      <!-- Lists & Quotes -->
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-list-bullet" @click="editor?.chain().focus().toggleBulletList().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('bulletList') }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-numbered-list" @click="editor?.chain().focus().toggleOrderedList().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('orderedList') }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-chat-bubble-bottom-center-text" @click="editor?.chain().focus().toggleBlockquote().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('blockquote') }" />
    </div>

    <!-- Editor Area -->
    <EditorContent :editor="editor" class="w-full" />
  </div>
</template>

<style>
/* Bulletproof CSS Un-Reset specifically for TipTap */
.ProseMirror ul {
  list-style-type: disc !important;
  padding-left: 1.5rem !important;
  margin-top: 0.5rem !important;
  margin-bottom: 0.5rem !important;
}
.ProseMirror ol {
  list-style-type: decimal !important;
  padding-left: 1.5rem !important;
  margin-top: 0.5rem !important;
  margin-bottom: 0.5rem !important;
}
.ProseMirror h2 {
  font-size: 1.5rem !important;
  font-weight: 700 !important;
  margin-top: 1rem !important;
  margin-bottom: 0.5rem !important;
}
.ProseMirror h3 {
  font-size: 1.25rem !important;
  font-weight: 600 !important;
  margin-top: 1rem !important;
  margin-bottom: 0.5rem !important;
}
.ProseMirror p {
  margin-bottom: 0.5rem !important;
}
.ProseMirror blockquote {
  border-left: 4px solid #cbd5e1 !important;
  padding-left: 1rem !important;
  font-style: italic !important;
  color: #64748b !important;
}
.tiptap p.is-editor-empty:first-child::before {
  color: #adb5bd;
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}
</style>
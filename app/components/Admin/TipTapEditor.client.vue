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
  content: props.modelValue,
  extensions: [
    StarterKit,
    Markdown,
  ],
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.storage.markdown.getMarkdown())
  },
})

// Sync updates from the parent safely
watch(() => props.modelValue, (value) => {
  if (!editor.value) return
  const isSame = editor.value.storage.markdown.getMarkdown() === value
  if (isSame) return
  
  editor.value.commands.setContent(value, false)
})

const insertMdcPictures = () => {
  editor.value?.chain().focus().insertContent(`\n::pictures\n:::div\n![Image Description](https://picsum.photos/600/400){.rounded-lg height="400" width="600"}\n:::\n:::div\n![Image Description](https://picsum.photos/600/400){.rounded-lg height="400" width="600"}\n:::\n::\n`).run()
}

const insertMdcTabs = () => {
  editor.value?.chain().focus().insertContent(`\n::tabs\n:::div{icon="i-heroicons-information-circle" label="Tab 1"}\nYour content here...\n:::\n:::div{icon="i-heroicons-bolt" label="Tab 2"}\nYour content here...\n:::\n::\n`).run()
}
</script>

<template>
  <div class="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden flex flex-col w-full shadow-sm">
    <div v-if="editor" class="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 w-full">
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-h2" @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('heading', { level: 2 }) }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-h3" @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('heading', { level: 3 }) }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-bold" @click="editor?.chain().focus().toggleBold().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('bold') }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-italic" @click="editor?.chain().focus().toggleItalic().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('italic') }" />
      <UButton size="sm" variant="ghost" color="gray" icon="i-heroicons-list-bullet" @click="editor?.chain().focus().toggleBulletList().run()" :class="{ 'bg-gray-200 dark:bg-gray-800': editor?.isActive('bulletList') }" />
      
      <div class="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-2 hidden sm:block"></div>
      
      <UButton size="xs" variant="soft" color="primary" icon="i-heroicons-photo" label="Image Grid" @click="insertMdcPictures" class="w-full sm:w-auto mt-1 sm:mt-0" />
      <UButton size="xs" variant="soft" color="primary" icon="i-heroicons-square-3-stack-3d" label="UI Tabs" @click="insertMdcTabs" class="w-full sm:w-auto mt-1 sm:mt-0" />
    </div>

    <EditorContent :editor="editor" class="p-4 min-h-[400px] prose dark:prose-invert max-w-none focus:outline-none w-full bg-white dark:bg-gray-900" />
  </div>
</template>

<style>
.tiptap p.is-editor-empty:first-child::before {
  color: #adb5bd;
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}
.tiptap:focus {
  outline: none;
}
</style>
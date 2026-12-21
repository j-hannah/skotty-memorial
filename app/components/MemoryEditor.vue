<template>
  <div class="overflow-hidden rounded-xl border border-ink/20 bg-white transition focus-within:border-ember focus-within:ring-2 focus-within:ring-ember/20">
    <div class="flex flex-wrap items-center gap-1 border-b border-ink/15 bg-sand/40 px-2 py-2" role="toolbar" aria-label="Memory formatting">
      <div class="flex items-center gap-1" role="group" aria-label="Text style">
        <button
          :class="[toolbarButtonClass, { 'bg-dusk/10 text-dusk': editor?.isActive('bold') }]"
          type="button"
          title="Bold"
          aria-label="Bold"
          :aria-pressed="editor?.isActive('bold') ?? false"
          :disabled="!editor"
          @click="editor?.chain().focus().toggleBold().run()"
        >
          <strong>B</strong>
        </button>
        <button
          :class="[toolbarButtonClass, { 'bg-dusk/10 text-dusk': editor?.isActive('italic') }]"
          type="button"
          title="Italic"
          aria-label="Italic"
          :aria-pressed="editor?.isActive('italic') ?? false"
          :disabled="!editor"
          @click="editor?.chain().focus().toggleItalic().run()"
        >
          <em>I</em>
        </button>
        <button
          :class="[toolbarButtonClass, { 'bg-dusk/10 text-dusk': editor?.isActive('underline') }]"
          type="button"
          title="Underline"
          aria-label="Underline"
          :aria-pressed="editor?.isActive('underline') ?? false"
          :disabled="!editor"
          @click="editor?.chain().focus().toggleUnderline().run()"
        >
          <span class="underline underline-offset-2">U</span>
        </button>
      </div>

      <span class="mx-1 h-6 border-l border-ink/15" role="separator" aria-orientation="vertical"></span>

      <select
        class="h-9 rounded-lg border-0 bg-transparent px-2 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember"
        aria-label="Paragraph style"
        :value="blockStyle"
        :disabled="!editor"
        @change="setBlockStyle"
      >
        <option value="paragraph">Paragraph</option>
        <option value="heading-2">Heading 2</option>
        <option value="heading-3">Heading 3</option>
      </select>

      <span class="mx-1 h-6 border-l border-ink/15" role="separator" aria-orientation="vertical"></span>

      <div class="flex items-center gap-1" role="group" aria-label="Paragraph formatting">
        <button
          :class="[toolbarButtonClass, { 'bg-dusk/10 text-dusk': editor?.isActive('bulletList') }]"
          type="button"
          title="Bulleted list"
          aria-label="Bulleted list"
          :aria-pressed="editor?.isActive('bulletList') ?? false"
          :disabled="!editor"
          @click="editor?.chain().focus().toggleBulletList().run()"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" class="size-5">
            <path d="M8 5h8M8 10h8M8 15h8" />
            <path d="M3.5 5h.01M3.5 10h.01M3.5 15h.01" stroke-width="2.5" />
          </svg>
        </button>
        <button
          :class="[toolbarButtonClass, { 'bg-dusk/10 text-dusk': editor?.isActive('orderedList') }]"
          type="button"
          title="Numbered list"
          aria-label="Numbered list"
          :aria-pressed="editor?.isActive('orderedList') ?? false"
          :disabled="!editor"
          @click="editor?.chain().focus().toggleOrderedList().run()"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" class="size-5">
            <path d="M8 5h8M8 10h8M8 15h8" />
            <path d="M3 4.5h1v2M3 9.5h1v2M3 14.5h1v2" />
          </svg>
        </button>
        <button
          :class="[toolbarButtonClass, { 'bg-dusk/10 text-dusk': editor?.isActive('blockquote') }]"
          type="button"
          title="Block quote"
          aria-label="Block quote"
          :aria-pressed="editor?.isActive('blockquote') ?? false"
          :disabled="!editor"
          @click="editor?.chain().focus().toggleBlockquote().run()"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" class="size-5">
            <path d="M4 5v10M8 6h8M8 10h8M8 14h5" />
          </svg>
        </button>
        <button
          :class="toolbarButtonClass"
          type="button"
          title="Horizontal divider"
          aria-label="Insert horizontal divider"
          :disabled="!editor"
          @click="editor?.chain().focus().setHorizontalRule().run()"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" class="size-5">
            <path d="M3 10h14" />
          </svg>
        </button>
        <button
          :class="[toolbarButtonClass, { 'bg-dusk/10 text-dusk': editor?.isActive('link') }]"
          type="button"
          title="Insert link"
          aria-label="Insert link"
          :aria-pressed="editor?.isActive('link') ?? false"
          :disabled="!editor"
          @click="openLinkForm"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" class="size-5">
            <path d="M8 12l4-4M7 14H5a3 3 0 010-6h3M13 6h2a3 3 0 010 6h-3" />
          </svg>
        </button>
      </div>

      <span class="mx-1 h-6 border-l border-ink/15" role="separator" aria-orientation="vertical"></span>

      <div class="flex items-center gap-1" role="group" aria-label="History">
        <button
          :class="toolbarButtonClass"
          type="button"
          title="Undo"
          aria-label="Undo"
          :disabled="!editor?.can().undo()"
          @click="editor?.chain().focus().undo().run()"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" class="size-5">
            <path d="M7 6L3.5 9.5 7 13M4 9.5h7a5 5 0 015 5" />
          </svg>
        </button>
        <button
          :class="toolbarButtonClass"
          type="button"
          title="Redo"
          aria-label="Redo"
          :disabled="!editor?.can().redo()"
          @click="editor?.chain().focus().redo().run()"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" class="size-5">
            <path d="M13 6l3.5 3.5L13 13M16 9.5H9a5 5 0 00-5 5" />
          </svg>
        </button>
      </div>
    </div>

    <form v-if="showLinkForm" class="flex flex-wrap items-end gap-2 border-b border-ink/15 bg-sand/25 p-3" @submit.prevent="applyLink">
      <label class="min-w-48 flex-1 text-sm font-medium text-ink" for="memory-link-url">
        Link address
        <input
          id="memory-link-url"
          v-model="linkUrl"
          class="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 font-normal"
          type="text"
          inputmode="url"
          autocomplete="url"
          placeholder="https://example.com"
        >
      </label>
      <button class="btn-ghost" type="submit">Apply link</button>
      <button v-if="editor?.isActive('link')" class="btn-ghost" type="button" @click="removeLink">Remove link</button>
      <button class="btn-ghost" type="button" @click="showLinkForm = false">Cancel</button>
      <p v-if="linkError" class="basis-full text-sm text-red-800" role="alert">{{ linkError }}</p>
    </form>

    <EditorContent :editor="editor" />
  </div>
</template>

<script setup lang="ts">
import { Markdown } from '@tiptap/markdown'
import StarterKit from '@tiptap/starter-kit'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const toolbarButtonClass = 'grid size-9 place-items-center rounded-lg text-sm text-ink/70 transition hover:bg-sand hover:text-dusk focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-40'
const allowedLinkProtocols = new Set(['http:', 'https:', 'mailto:', 'tel:'])
const showLinkForm = ref(false)
const linkUrl = ref('')
const linkError = ref('')

const editor = useEditor({
  content: props.modelValue,
  contentType: 'markdown',
  extensions: [
    StarterKit.configure({
      code: false,
      codeBlock: false,
      heading: { levels: [2, 3] },
      link: {
        autolink: false,
        defaultProtocol: 'https',
        linkOnPaste: false,
        openOnClick: false,
        isAllowedUri: (uri, { defaultValidate }) => {
          if (!defaultValidate(uri)) return false
          try {
            return allowedLinkProtocols.has(new URL(uri).protocol)
          } catch {
            return false
          }
        },
      },
      strike: false,
    }),
    Markdown.configure({ markedOptions: { gfm: false } }),
  ],
  editorProps: {
    attributes: {
      id: 'memory-text',
      role: 'textbox',
      'aria-label': 'Your memory',
      'aria-multiline': 'true',
      'aria-required': 'true',
      class: 'min-h-36 w-full bg-white px-4 py-3 text-ink outline-none focus:outline-none',
    },
  },
  onUpdate: ({ editor }) => emit('update:modelValue', editor.getMarkdown()),
})

const blockStyle = computed(() => {
  if (editor.value?.isActive('heading', { level: 2 })) return 'heading-2'
  if (editor.value?.isActive('heading', { level: 3 })) return 'heading-3'
  return 'paragraph'
})

watch(() => props.modelValue, (value) => {
  const currentEditor = editor.value
  if (currentEditor && currentEditor.getMarkdown() !== value) {
    currentEditor.commands.setContent(value, { contentType: 'markdown', emitUpdate: false })
  }
})

function setBlockStyle(event: Event) {
  const currentEditor = editor.value
  const value = (event.target as HTMLSelectElement).value
  if (!currentEditor) return

  const chain = currentEditor.chain().focus()
  if (value === 'heading-2') chain.setHeading({ level: 2 }).run()
  else if (value === 'heading-3') chain.setHeading({ level: 3 }).run()
  else chain.setParagraph().run()
}

function openLinkForm() {
  const currentEditor = editor.value
  if (!currentEditor) return

  linkUrl.value = currentEditor.getAttributes('link').href ?? ''
  linkError.value = ''
  showLinkForm.value = true
}

function applyLink() {
  const currentEditor = editor.value
  if (!currentEditor) return
  if (currentEditor.state.selection.empty && !currentEditor.isActive('link')) {
    linkError.value = 'Select some text in your memory before adding a link.'
    return
  }

  const value = linkUrl.value.trim()
  if (!value) {
    linkError.value = 'Enter a web address or email link.'
    return
  }

  const candidate = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`
  let url: URL
  try {
    url = new URL(candidate)
  } catch {
    linkError.value = 'Enter a valid web address or email link.'
    return
  }
  if (!allowedLinkProtocols.has(url.protocol)) {
    linkError.value = 'Only web, email, and telephone links are supported.'
    return
  }

  currentEditor.chain().focus().extendMarkRange('link').setLink({ href: url.href }).run()
  showLinkForm.value = false
}

function removeLink() {
  editor.value?.chain().focus().extendMarkRange('link').unsetLink().run()
  showLinkForm.value = false
}
</script>

<style scoped>
:deep(.tiptap > :first-child) {
  margin-top: 0;
}

:deep(.tiptap p + p),
:deep(.tiptap h2 + p),
:deep(.tiptap h3 + p) {
  margin-top: 0.75em;
}

:deep(.tiptap h2),
:deep(.tiptap h3) {
  color: #343a40;
  font-family: inherit;
  font-weight: 700;
  line-height: 1.3;
}

:deep(.tiptap h2) {
  font-size: 1.25rem;
}

:deep(.tiptap h3) {
  font-size: 1.1rem;
}

:deep(.tiptap ul),
:deep(.tiptap ol) {
  margin-block: 0.5em;
  padding-left: 1.5em;
}

:deep(.tiptap ul) {
  list-style: disc;
}

:deep(.tiptap ol) {
  list-style: decimal;
}

:deep(.tiptap blockquote) {
  margin-block: 0.75em;
  border-left: 3px solid currentColor;
  padding-left: 1em;
  color: rgb(52 58 64 / 75%);
}

:deep(.tiptap a) {
  color: #7c3f2a;
  text-decoration: underline;
  text-underline-offset: 2px;
}

:deep(.tiptap hr) {
  margin-block: 0.75em;
  border-color: currentColor;
}
</style>

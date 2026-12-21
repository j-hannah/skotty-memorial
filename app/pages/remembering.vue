<template>
  <main>
    <PageIntro
      eyebrow="Remembering"
      title="Words from those who loved him"
      description="Stories and memories from family, friends, and everyone whose life Scott touched."
    />
    <div class="wrap py-10">
    <div v-if="approved.length" class="mt-10 grid gap-6 md:grid-cols-2">
      <figure v-for="m in approved" :key="m.name" class="rounded-2xl border border-ink/10 bg-white p-7">
        <blockquote class="memory-quote h-display text-xl leading-snug text-dusk" v-html="renderMemoryMarkdown(m.text)"></blockquote>
        <figcaption class="mt-4 text-sm font-medium text-ink/60">
          &mdash; {{ m.name }}
          <time v-if="m.submittedAt && formatSubmittedAt(m.submittedAt)" :datetime="m.submittedAt" class="ml-1 font-normal">
            &middot; Submitted {{ formatSubmittedAt(m.submittedAt) }}
          </time>
        </figcaption>
      </figure>
    </div>
    <p v-else class="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-ink/60">No memories are available to display just yet.</p>
    <div class="mt-12 rounded-3xl bg-sand p-8 text-center">
      <h2 class="h-display text-2xl">Share a memory of Scott</h2>
      <p class="mt-2 text-ink/70">A story, a photo, a funny moment. It all helps keep him with us.</p>
      <p class="mt-2 text-sm text-ink/60">Submissions are reviewed before they are added to the page. Leave your name blank to share anonymously.</p>
      <button class="btn mt-5" type="button" @click="toggleForm">
        {{ showForm ? 'Close form' : 'Share a memory' }}
      </button>
      <Transition name="memory-panel" mode="out-in">
        <p v-if="submitted" key="success" class="mt-5 rounded-2xl bg-white p-5 text-dusk" role="status">
          Thank you for sharing your memory. It will appear on the page once it has been reviewed and approved.
        </p>
        <form v-else-if="showForm" id="memory-submission-form" key="form" class="mx-auto mt-6 max-w-2xl text-left" :aria-busy="isSubmitting" @submit.prevent="submitMemory">
          <label for="memory-name" class="mb-2 block text-sm font-semibold text-ink">Your name <span class="font-normal text-ink/60">(optional)</span></label>
          <input
            id="memory-name"
            v-model="name"
            class="mb-5 w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-ink"
            type="text"
            maxlength="100"
            autocomplete="name"
            placeholder="Leave blank to remain anonymous"
          >
          <label for="memory-text" class="mb-2 block text-sm font-semibold text-ink">Your memory</label>
          <LazyMemoryEditor v-model="memory" />
          <p class="mt-2 text-right text-sm text-ink/60">{{ memory.length }} / 5000 characters</p>
          <p v-if="errorMessage" class="mt-3 text-sm text-red-800" role="alert">{{ errorMessage }}</p>
          <button class="btn mt-5" type="submit" :disabled="isSubmitting || !memory.trim() || memory.length > 5000">
            <Transition name="memory-button" mode="out-in">
              <span :key="isSubmitting ? 'sending' : 'send'">
                {{ isSubmitting ? 'Sending...' : 'Send memory' }}
              </span>
            </Transition>
          </button>
        </form>
      </Transition>
    </div>
    <section class="mt-20">
      <h2 class="h-display text-3xl">In the news</h2>
      <ul class="mt-6 divide-y divide-ink/10">
        <li v-for="n in items" :key="n.url" class="py-4">
          <a :href="n.url" target="_blank" rel="noopener" class="font-medium text-dusk hover:text-ember">{{ n.title }}</a>
          <p class="text-sm text-ink/50">{{ n.source }}<span v-if="n.date"> &middot; {{ n.date }}</span></p>
        </li>
      </ul>
    </section>
    </div>
  </main>
</template>
<script setup lang="ts">
import memories from '~/data/memories.json'
import news from '~/data/news.json'
import { renderMemoryMarkdown } from '~/utils/memoryMarkdown'
useSeoMeta({
  title: 'Remembering Scott | Scott P. Hannah',
  description: 'Read memories from family and friends, and share a story about Scott Hannah.',
})
interface MemoryEntry {
  name: string
  text: string
  approved: boolean
  submittedAt?: string
}
const memoryEntries: MemoryEntry[] = memories
const items = [...news].sort((a, b) => (a.date < b.date ? 1 : -1))
const submissionDateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
})

const approved = memoryEntries
  .filter(m => m.approved)
  .sort((a, b) => {
    const timeA = submissionTime(a.submittedAt)
    const timeB = submissionTime(b.submittedAt)
    if (timeA === null) return timeB === null ? 0 : 1
    if (timeB === null) return -1
    return timeB - timeA
  })

function submissionTime(value?: string) {
  if (!value) return null
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? null : timestamp
}

function formatSubmittedAt(value: string) {
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? null : `${submissionDateFormatter.format(timestamp)} UTC`
}

const showForm = ref(false)
const submitted = ref(false)
const isSubmitting = ref(false)
const name = ref('')
const memory = ref('')
const errorMessage = ref('')

function toggleForm() {
  if (submitted.value) {
    submitted.value = false
    name.value = ''
    memory.value = ''
  }
  showForm.value = !showForm.value
  errorMessage.value = ''
}

async function submitMemory() {
  if (isSubmitting.value) return
  if (!memory.value.trim()) {
    errorMessage.value = 'Please enter a memory before sending.'
    return
  }
  if (memory.value.length > 5000) {
    errorMessage.value = 'Please keep your memory to 5,000 characters or fewer.'
    return
  }

  isSubmitting.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/memories', {
      method: 'POST',
      body: { name: name.value, memory: memory.value },
    })
    submitted.value = true
    showForm.value = false
    name.value = ''
    memory.value = ''
  } catch {
    errorMessage.value = 'We could not send your memory right now. Please try again in a little while.'
  } finally {
    isSubmitting.value = false
  }
}
</script>
<style scoped>
.memory-panel-enter-active,
.memory-panel-leave-active {
  overflow: hidden;
  transition:
    max-height 360ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 240ms ease,
    transform 240ms ease;
}

.memory-panel-enter-from,
.memory-panel-leave-to {
  max-height: 0;
  opacity: 0;
  transform: translateY(-0.4rem);
}

.memory-panel-enter-to,
.memory-panel-leave-from {
  max-height: 36rem;
  opacity: 1;
  transform: translateY(0);
}

.memory-button-enter-active,
.memory-button-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.memory-button-enter-from,
.memory-button-leave-to {
  opacity: 0;
  transform: translateY(0.15rem);
}

.memory-quote :deep(p + p) {
  margin-top: 0.75em;
}

.memory-quote :deep(hr) {
  margin-block: 0.75em;
  border-color: currentColor;
}

.memory-quote :deep(ul),
.memory-quote :deep(ol) {
  margin-block: 0.75em;
  padding-left: 1.5em;
}

.memory-quote :deep(ul) {
  list-style: disc;
}

.memory-quote :deep(ol) {
  list-style: decimal;
}

.memory-quote :deep(blockquote) {
  margin-block: 0.75em;
  border-left: 3px solid currentColor;
  padding-left: 1em;
}

.memory-quote :deep(a) {
  color: #7c3f2a;
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>

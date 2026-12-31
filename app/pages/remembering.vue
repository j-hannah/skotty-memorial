<template>
  <main>
    <PageIntro
      eyebrow="Remembering"
      title="Words from those who loved him"
      description="Stories and memories from family, friends, and everyone whose life Scott touched."
    />
    <div class="wrap py-10">
    <div id="share-memory" class="mb-12 scroll-mt-24 rounded-3xl bg-sand p-8 text-center">
      <h2 class="h-display text-2xl">Share a memory of Scott</h2>
      <p class="mt-2 text-ink/70">A story, a funny moment, a favorite memory. It all helps keep him with us.</p>
      <button class="btn mt-5" type="button" @click="toggleForm">
        {{ showForm ? 'Close form' : 'Share a memory' }}
      </button>
      <Transition name="memory-panel" mode="out-in" @after-enter="onMemoryPanelEntered">
        <p v-if="submitted" key="success" ref="successMessage" class="mt-5 rounded-2xl bg-white p-5 text-dusk" role="status">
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
            placeholder="Leave blank to omit your name"
          >
          <label for="memory-text" class="mb-2 block text-sm font-semibold text-ink">Your memory</label>
          <LazyMemoryEditor v-model="memory" />
          <p class="mt-2 text-right text-sm text-ink/60">{{ memory.length }} / 5000 characters</p>
          <p class="mt-3 text-sm text-ink/60">Submissions are reviewed before they are added to the page. By submitting a memory, you give permission for it and your name, if provided, to be published. Leave your name blank to omit it. See the <NuxtLink to="/privacy-policy" class="underline hover:text-dusk">Privacy Policy</NuxtLink> for details.</p>
          <div v-if="turnstileSiteKey" class="mt-4">
            <div id="memory-turnstile" ref="turnstileContainer"></div>
          </div>
          <p v-else class="mt-3 text-sm text-red-800" role="alert">
            Memory verification is not configured. Please try again later.
          </p>
          <p v-if="errorMessage" class="mt-3 text-sm text-red-800" role="alert">{{ errorMessage }}</p>
          <button class="btn mt-5" type="submit" :disabled="isSubmitting || !memory.trim() || memory.length > 5000 || !turnstileSiteKey || !turnstileToken">
            <Transition name="memory-button" mode="out-in">
              <span :key="isSubmitting ? 'sending' : 'send'">
                {{ isSubmitting ? 'Sending...' : 'Send memory' }}
              </span>
            </Transition>
          </button>
        </form>
      </Transition>
    </div>
    <section aria-labelledby="memories-heading">
      <div class="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 id="memories-heading" class="h-display text-3xl text-dusk">Keeping his memory close</h2>
          <p class="mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">
            Memories shared in Scott&rsquo;s Facebook group, with authors&rsquo; names omitted.
            Dates show when each story was shared, not when it happened.
          </p>
        </div>
        <label class="text-sm font-medium text-ink/80">
          Sort by date shared
          <select v-model="sortOrder" class="mt-2 block w-full rounded-lg border border-ink/20 bg-white px-3 py-2.5">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>
      <p class="mt-6 text-sm text-ink/60" aria-live="polite">{{ displayedMemories.length }} memories</p>
    <div v-if="displayedMemories.length" class="mt-5 grid items-start gap-6 md:grid-cols-2">
      <figure v-for="m in displayedMemories" :key="m.id" class="rounded-2xl border border-ink/10 bg-white p-6 sm:p-7">
        <blockquote v-if="m.postedAt" class="whitespace-pre-line text-base leading-relaxed text-dusk">{{ m.text }}</blockquote>
        <blockquote v-else class="memory-quote h-display text-xl leading-snug text-dusk" v-html="renderMemoryMarkdown(m.text)"></blockquote>
        <figcaption class="mt-5 border-t border-ink/10 pt-4 text-sm font-medium text-ink/60">
          <span v-if="m.name">&mdash; {{ m.name }}</span>
          <time v-if="m.postedAt" :datetime="m.postedAt" class="block font-normal">
            Shared {{ formatPostedAt(m.postedAt) }}
          </time>
          <time v-if="m.submittedAt && formatSubmittedAt(m.submittedAt)" :datetime="m.submittedAt" class="ml-1 font-normal">
            &middot; Submitted {{ formatSubmittedAt(m.submittedAt) }}
          </time>
        </figcaption>
      </figure>
    </div>
    <p v-else class="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-ink/60">No memories are available to display just yet.</p>
    </section>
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
import facebookMemories from '~/data/facebook-memories.json'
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
interface DisplayMemory {
  id: string
  name?: string
  text: string
  submittedAt?: string
  postedAt?: string
  memoryDate?: string
}
const memoryEntries: MemoryEntry[] = memories
const sortOrder = ref<'newest' | 'oldest'>('newest')
const items = [...news].sort((a, b) => (a.date < b.date ? 1 : -1))
const submissionDateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
})

const displayedMemories = computed(() => {
  const entries: DisplayMemory[] = [
    ...facebookMemories,
    ...memoryEntries
      .filter(m => m.approved)
      .map((m, index) => ({ ...m, id: `submitted-${index}` })),
  ]
  return entries.sort((a, b) => {
    const timeA = submissionTime(a.postedAt ?? a.submittedAt)
    const timeB = submissionTime(b.postedAt ?? b.submittedAt)
    if (timeA === null) return timeB === null ? 0 : 1
    if (timeB === null) return -1
    return sortOrder.value === 'newest' ? timeB - timeA : timeA - timeB
  })
})

const postDateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

function formatPostedAt(value: string) {
  return postDateFormatter.format(new Date(`${value}T00:00:00Z`))
}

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
const successMessage = ref<HTMLElement | null>(null)
const isSubmitting = ref(false)
const name = ref('')
const memory = ref('')
const errorMessage = ref('')
const turnstileContainer = ref<HTMLElement | null>(null)
const turnstileToken = ref('')
const turnstileWidgetId = ref<string | undefined>(undefined)
const renderedTurnstileContainer = ref<HTMLElement | null>(null)
const runtimeConfig = useRuntimeConfig()
const turnstileSiteKey = runtimeConfig.public.turnstileSiteKey as string

declare global {
  interface Window {
    turnstile?: {
      render(container: HTMLElement | string, options: {
        sitekey: string
        action?: string
        appearance?: 'always' | 'execute' | 'interaction-only'
        size?: 'invisible' | 'normal' | 'flexible'
        callback: (token: string) => void
        'expired-callback': () => void
        'error-callback': () => void
      }): string
      reset(widgetId?: string): void
    }
  }
}

useHead({
  script: turnstileSiteKey
    ? [{ src: 'https://challenges.cloudflare.com/turnstile/v0/api.js', async: true, defer: true, onload: () => {
        if (showForm.value) renderTurnstile()
      } }]
    : [],
})

watch(showForm, async (isOpen) => {
  if (!isOpen) {
    turnstileToken.value = ''
    renderedTurnstileContainer.value = null
    if (turnstileWidgetId.value && window.turnstile) {
      window.turnstile.reset(turnstileWidgetId.value)
    }
    return
  }
  if (!turnstileSiteKey) return
  await nextTick()
  renderTurnstile()
})

function renderTurnstile() {
  if (!turnstileContainer.value || !window.turnstile) return
  if (renderedTurnstileContainer.value === turnstileContainer.value) return
  turnstileToken.value = ''
  turnstileWidgetId.value = window.turnstile.render(turnstileContainer.value, {
    sitekey: turnstileSiteKey,
    action: 'memory_submit',
    appearance: 'interaction-only',
    callback: (token) => {
      turnstileToken.value = token
    },
    'expired-callback': () => {
      turnstileToken.value = ''
    },
    'error-callback': () => {
      turnstileToken.value = ''
    },
  })
  renderedTurnstileContainer.value = turnstileContainer.value
}

onMounted(() => {
  if (showForm.value) renderTurnstile()
})

function toggleForm() {
  if (submitted.value) {
    submitted.value = false
    name.value = ''
    memory.value = ''
  }
  showForm.value = !showForm.value
  errorMessage.value = ''
  turnstileToken.value = ''
}

function onMemoryPanelEntered() {
  if (!submitted.value) {
    if (showForm.value) renderTurnstile()
    return
  }
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  successMessage.value?.scrollIntoView({ behavior, block: 'center' })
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
  if (!turnstileSiteKey || !turnstileToken.value) {
    errorMessage.value = 'Please complete memory verification before sending.'
    return
  }

  isSubmitting.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/memories', {
      method: 'POST',
      body: { name: name.value, memory: memory.value, turnstileToken: turnstileToken.value },
    })
    submitted.value = true
    showForm.value = false
    name.value = ''
    memory.value = ''
  } catch {
    errorMessage.value = 'We could not send your memory right now. Please try again in a little while.'
    turnstileToken.value = ''
    if (turnstileWidgetId.value && window.turnstile) {
      window.turnstile.reset(turnstileWidgetId.value)
    }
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

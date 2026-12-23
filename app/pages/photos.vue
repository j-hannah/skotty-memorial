<template>
  <main>
    <PageIntro
      eyebrow="Social photos"
      title="Moments with Scotty"
      description="Photos shared on Facebook and Instagram, collected in one place."
    />
    <div class="wrap py-10">

    <section class="grid grid-cols-1 gap-4 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Photo filters">
      <label class="text-sm font-medium text-ink/80">
        Source
        <select v-model="sourceFilter" class="mt-2 block w-full rounded-lg border border-ink/20 bg-paper px-3 py-2.5">
          <option value="all">All sources</option>
          <option value="facebook-posted">Facebook · Posted</option>
          <option value="facebook-tagged">Facebook · Tagged</option>
          <option value="facebook-scott">Facebook · Scott&rsquo;s posts</option>
          <option value="facebook-timeline">Facebook · On Scott&rsquo;s timeline</option>
          <option value="instagram-sqwa">Instagram · @scottysqwa</option>
          <option value="instagram-films">Instagram · @scottyfilmsmedia</option>
        </select>
      </label>
      <label class="text-sm font-medium text-ink/80">
        From
        <input v-model="fromDate" type="date" class="mt-2 block w-full min-w-0 max-w-full rounded-lg border border-ink/20 bg-paper px-3 py-2.5" />
      </label>
      <label class="text-sm font-medium text-ink/80">
        To
        <input v-model="toDate" type="date" class="mt-2 block w-full min-w-0 max-w-full rounded-lg border border-ink/20 bg-paper px-3 py-2.5" />
      </label>
      <label class="text-sm font-medium text-ink/80">
        Sort by date
        <select v-model="sortOrder" class="mt-2 block w-full rounded-lg border border-ink/20 bg-paper px-3 py-2.5">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </label>
    </section>

    <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-ink/65" aria-live="polite">
        Showing {{ visiblePhotos.length }} of {{ totalPhotos }} photos
      </p>
      <button
        v-if="sourceFilter !== 'all' || fromDate || toDate || sortOrder !== 'newest'"
        class="text-sm font-semibold text-ember hover:underline"
        @click="clearFilters"
      >Clear filters</button>
    </div>

    <p v-if="status === 'pending'" class="mt-8 text-center text-sm text-ink/60">Loading social photos&hellip;</p>
    <p v-else-if="error" class="mt-8 rounded-xl border border-red-300 bg-white p-5 text-sm text-red-800">
      The photo archive could not be loaded.
      <button class="ml-2 font-semibold underline" @click="refresh()">Try again</button>
    </p>
    <div v-else-if="visiblePhotos.length" class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      <SocialPhotoCard
        v-for="(photo, index) in visiblePhotos"
        :key="photo.id"
        :photo="photo"
        @open="selectedIndex = index"
      />
    </div>
    <div v-else-if="!totalPhotos" class="mt-5 rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
      <h2 class="h-display text-2xl">No photos match these filters</h2>
      <p class="mt-2 text-sm text-ink/65">Try a different source or date range.</p>
    </div>

    <p v-if="loadingMore" role="status" class="mt-8 text-center text-sm text-ink/60">Loading more photos&hellip;</p>
    <p v-if="loadMoreError" role="alert" class="mt-8 text-center text-sm text-red-800">
      More photos could not be loaded.
      <button class="ml-2 font-semibold underline" @click="loadMore">Try again</button>
    </p>
    <InfiniteScrollSentinel v-if="hasMore && !loadMoreError && !error" @visible="loadMore" />

    <dialog
      ref="dialog"
      class="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none items-center justify-center border-0 bg-black/90 p-4 open:flex"
      aria-modal="true"
      aria-label="Photo viewer"
      @cancel.prevent="selectedIndex = null"
      @click.self="selectedIndex = null"
    >
      <template v-if="selectedPhoto">
      <button class="absolute left-3 text-5xl text-white/70 hover:text-white" aria-label="Previous photo" @click="step(-1)">&lsaquo;</button>
      <div class="max-h-full max-w-5xl overflow-y-auto rounded-xl bg-paper p-4 shadow-2xl sm:p-6">
        <img :src="selectedPhoto.image" :alt="selectedPhoto.alt || `Photo from ${selectedPhoto.sourceLabel}`" class="mx-auto max-h-[72vh] max-w-full rounded-lg object-contain" />
        <div class="mt-4 flex flex-wrap items-baseline justify-between gap-2">
          <p class="font-semibold text-dusk">{{ selectedPhoto.sourceLabel }}</p>
          <time v-if="selectedPhoto.dateIso" :datetime="selectedPhoto.dateIso" class="text-sm text-ink/60">{{ selectedDate }}</time>
        </div>
        <p v-if="selectedPhoto.caption" class="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/80">{{ selectedPhoto.caption }}</p>
        <div v-if="selectedHasEngagement" class="mt-3 flex flex-wrap gap-4 text-sm text-ink/65">
          <span v-if="selectedPhoto.reactionsCount !== null && selectedPhoto.reactionsCount > 0">{{ selectedPhoto.reactionsCount.toLocaleString() }} reactions</span>
          <span v-if="selectedPhoto.likesCount !== null && selectedPhoto.likesCount > 0">{{ selectedPhoto.likesCount.toLocaleString() }} likes</span>
          <span v-if="selectedPhoto.commentsCount !== null && selectedPhoto.commentsCount > 0">{{ selectedPhoto.commentsCount.toLocaleString() }} comments</span>
          <span v-if="selectedPhoto.sharesCount !== null && selectedPhoto.sharesCount > 0">{{ selectedPhoto.sharesCount.toLocaleString() }} shares</span>
          <span v-if="selectedPhoto.viewsCount !== null && selectedPhoto.viewsCount > 0">{{ selectedPhoto.viewsCount.toLocaleString() }} views</span>
        </div>
        <a v-if="selectedPhoto.postUrl" :href="selectedPhoto.postUrl" target="_blank" rel="noopener noreferrer" class="mt-4 inline-block text-sm font-semibold text-ember hover:underline">
          View original post <span aria-hidden="true">&rarr;</span>
        </a>
      </div>
      <button class="absolute right-3 text-5xl text-white/70 hover:text-white" aria-label="Next photo" @click="step(1)">&rsaquo;</button>
      <button autofocus class="absolute right-5 top-3 text-4xl text-white/80" aria-label="Close photo viewer" @click="selectedIndex = null">&times;</button>
      </template>
    </dialog>
    </div>
  </main>
</template>

<script setup lang="ts">
import type { SocialPhoto, SocialPhotoFilter } from '~/utils/socialPhotos'

interface SocialPhotoResponse {
  photos: SocialPhoto[]
  total: number
  page: number
  pageSize: number
}

useSeoMeta({
  title: 'Social Photos | Scott P. Hannah',
  description: 'Photos Scott shared on Facebook and Instagram.',
})

const pageSize = 48
const sourceFilter = ref<SocialPhotoFilter>('all')
const fromDate = ref('')
const toDate = ref('')
const sortOrder = ref<'newest' | 'oldest'>('newest')
const currentPage = ref(1)
const selectedIndex = ref<number | null>(null)
const query = computed(() => ({
  source: sourceFilter.value,
  from: fromDate.value || undefined,
  to: toDate.value || undefined,
  sort: sortOrder.value,
  page: 1,
}))

const { data: photoResponse, status, error, refresh } = await useFetch<SocialPhotoResponse>('/api/social/photos', {
  query,
  default: () => ({ photos: [], total: 0, page: 1, pageSize }),
})

const visiblePhotos = ref<SocialPhoto[]>([])
const totalPhotos = ref(0)
const loadingMore = ref(false)
const loadMoreError = ref(false)
const hasMore = computed(() => visiblePhotos.value.length < totalPhotos.value)
const selectedPhoto = computed(() => selectedIndex.value === null ? null : visiblePhotos.value[selectedIndex.value] ?? null)
const dialog = ref<HTMLDialogElement | null>(null)
useModalDialog(computed(() => !!selectedPhoto.value), dialog)
const selectedHasEngagement = computed(() => {
  const photo = selectedPhoto.value
  return !!photo && (
    (photo.reactionsCount !== null && photo.reactionsCount > 0) ||
    (photo.likesCount !== null && photo.likesCount > 0) ||
    (photo.commentsCount !== null && photo.commentsCount > 0) ||
    (photo.sharesCount !== null && photo.sharesCount > 0) ||
    (photo.viewsCount !== null && photo.viewsCount > 0)
  )
})
const selectedDate = computed(() => {
  if (!selectedPhoto.value?.dateIso) return ''
  const date = new Date(`${selectedPhoto.value.dateIso.slice(0, 10)}T12:00:00`)
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(date)
})

let filterRevision = 0
let activeRequest: AbortController | null = null

watch(photoResponse, (response) => {
  if (!response) return
  visiblePhotos.value = response.photos
  totalPhotos.value = response.total
  currentPage.value = response.page
  loadMoreError.value = false
}, { immediate: true })

const loadMore = async () => {
  if (loadingMore.value || !hasMore.value || status.value === 'pending') return

  const controller = new AbortController()
  const revision = filterRevision
  activeRequest = controller
  loadingMore.value = true
  try {
    const response = await $fetch<SocialPhotoResponse>('/api/social/photos', {
      query: {
        source: sourceFilter.value,
        from: fromDate.value || undefined,
        to: toDate.value || undefined,
        sort: sortOrder.value,
        page: currentPage.value + 1,
      },
      signal: controller.signal,
    })
    if (revision !== filterRevision) return
    visiblePhotos.value.push(...response.photos)
    totalPhotos.value = response.total
    currentPage.value = response.page
    loadMoreError.value = false
  } catch {
    if (!controller.signal.aborted && revision === filterRevision) loadMoreError.value = true
  } finally {
    if (activeRequest === controller) {
      activeRequest = null
      loadingMore.value = false
    }
  }
}

const clearFilters = () => {
  sourceFilter.value = 'all'
  fromDate.value = ''
  toDate.value = ''
  sortOrder.value = 'newest'
}

const step = (direction: number) => {
  if (selectedIndex.value === null || visiblePhotos.value.length < 2) return
  selectedIndex.value = (selectedIndex.value + direction + visiblePhotos.value.length) % visiblePhotos.value.length
}

const handleKeydown = (event: KeyboardEvent) => {
  if (selectedIndex.value === null) return
  if (event.key === 'Escape') {
    event.preventDefault()
    selectedIndex.value = null
  }
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
}

watch([sourceFilter, fromDate, toDate, sortOrder], () => {
  filterRevision += 1
  activeRequest?.abort()
  activeRequest = null
  loadingMore.value = false
  loadMoreError.value = false
  visiblePhotos.value = []
  totalPhotos.value = 0
  currentPage.value = 1
  selectedIndex.value = null
}, { flush: 'sync' })

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

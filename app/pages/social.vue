<template>
  <main>
    <PageIntro
      eyebrow="From Facebook & Instagram"
      title="Social posts"
      description="A collection of moments, photos, and words from Scott&rsquo;s accounts. Facebook posts by others on his timeline are labeled separately."
    />

    <section class="wrap py-10" aria-label="Social post filters">
      <div class="grid grid-cols-1 gap-4 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label class="text-sm font-medium text-ink/80">
          Account
          <select v-model="sourceFilter" class="mt-2 block w-full rounded-lg border border-ink/20 bg-paper px-3 py-2.5">
            <option value="scott">Scott&rsquo;s posts</option>
            <option value="all">All posts, including timeline posts</option>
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
      </div>

      <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-ink/65" aria-live="polite">
          Showing {{ visiblePosts.length }} of {{ totalPosts }} posts
        </p>
        <button
          v-if="sourceFilter !== 'scott' || fromDate || toDate || sortOrder !== 'newest'"
          class="text-sm font-semibold text-ember hover:underline"
          @click="clearFilters"
        >Clear filters</button>
      </div>

      <p v-if="status === 'pending'" class="mt-8 text-center text-sm text-ink/60">Loading social posts&hellip;</p>
      <p v-else-if="error" class="mt-8 rounded-xl border border-red-300 bg-white p-5 text-sm text-red-800">
        The social archive could not be loaded.
        <button class="ml-2 font-semibold underline" @click="refresh()">Try again</button>
      </p>
      <div v-else-if="visiblePosts.length" class="mx-auto mt-5 grid max-w-3xl gap-5">
        <SocialPostCard v-for="post in visiblePosts" :key="post.id" :post="post" />
      </div>
      <div v-else-if="!totalPosts" class="mt-5 rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
        <h2 class="h-display text-2xl">No posts match these filters</h2>
        <p class="mt-2 text-sm text-ink/65">Try a different account or date range.</p>
      </div>

      <p v-if="loadingMore" role="status" class="mt-8 text-center text-sm text-ink/60">Loading more posts&hellip;</p>
      <p v-if="loadMoreError" role="alert" class="mt-8 text-center text-sm text-red-800">
        More posts could not be loaded.
        <button class="ml-2 font-semibold underline" @click="loadMore">Try again</button>
      </p>
      <InfiniteScrollSentinel v-if="hasMore && !loadMoreError && !error" @visible="loadMore" />
    </section>
  </main>
</template>

<script setup lang="ts">
import type { SocialFeedFilter, SocialPost } from '~/utils/socialPosts'

interface SocialFeedResponse {
  posts: SocialPost[]
  total: number
  page: number
  pageSize: number
}

useSeoMeta({
  title: 'Social Posts | Scott P. Hannah',
  description: 'Photos and posts Scott shared on Facebook and Instagram.',
})

const pageSize = 24
const sourceFilter = ref<SocialFeedFilter>('scott')
const fromDate = ref('')
const toDate = ref('')
const sortOrder = ref<'newest' | 'oldest'>('newest')
const currentPage = ref(1)
const query = computed(() => ({
  source: sourceFilter.value,
  from: fromDate.value || undefined,
  to: toDate.value || undefined,
  sort: sortOrder.value,
  page: 1,
}))

const { data: feedResponse, status, error, refresh } = await useFetch<SocialFeedResponse>('/api/social/posts', {
  query,
  default: () => ({ posts: [], total: 0, page: 1, pageSize }),
})

const visiblePosts = ref<SocialPost[]>([])
const totalPosts = ref(0)
const loadingMore = ref(false)
const loadMoreError = ref(false)
const hasMore = computed(() => visiblePosts.value.length < totalPosts.value)
let filterRevision = 0
let activeRequest: AbortController | null = null

watch(feedResponse, (response) => {
  if (!response) return
  visiblePosts.value = response.posts
  totalPosts.value = response.total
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
    const response = await $fetch<SocialFeedResponse>('/api/social/posts', {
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
    visiblePosts.value.push(...response.posts)
    totalPosts.value = response.total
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
  sourceFilter.value = 'scott'
  fromDate.value = ''
  toDate.value = ''
  sortOrder.value = 'newest'
}

watch([sourceFilter, fromDate, toDate, sortOrder], () => {
  filterRevision += 1
  activeRequest?.abort()
  activeRequest = null
  loadingMore.value = false
  loadMoreError.value = false
  visiblePosts.value = []
  totalPosts.value = 0
  currentPage.value = 1
}, { flush: 'sync' })
</script>

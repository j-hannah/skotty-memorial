<template>
  <article class="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
    <header class="flex items-start justify-between gap-4 p-5 pb-3">
      <div>
        <p class="text-sm font-semibold text-dusk">{{ post.sourceLabel }}</p>
        <p class="mt-1 text-xs text-ink/60">
          <span v-if="post.type" class="capitalize">{{ post.type }}</span>
          <span v-if="post.type"> · </span>
          <time v-if="post.dateIso" :datetime="post.dateIso">{{ dateLabel }}</time>
          <span v-else>Date unavailable</span>
          <span v-if="post.yearsAgo !== undefined"> · {{ post.yearsAgo }} {{ post.yearsAgo === 1 ? 'year' : 'years' }} ago</span>
        </p>
      </div>
      <a
        v-if="post.postUrl"
        :href="post.postUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="shrink-0 text-xs font-semibold text-ember hover:underline"
      >View original <span aria-hidden="true">&rarr;</span></a>
    </header>

    <div v-if="displayImages.length" :class="displayImages.length > 1 ? 'grid grid-cols-2 gap-1 px-5' : 'px-5'">
      <a
        v-for="(image, index) in displayImages"
        :key="image"
        :href="image"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="`Open ${post.imageAlts[index] || 'post image'} in a new tab`"
        class="relative block overflow-hidden rounded-lg bg-ink/5"
      >
        <img
          :src="image"
          :alt="post.imageAlts[index] || `Image from ${post.sourceLabel}`"
          loading="lazy"
          decoding="async"
          :class="displayImages.length === 1 ? (compact ? 'max-h-56' : 'max-h-[34rem]') + ' w-full object-contain' : 'aspect-square h-full w-full object-cover'"
        />
        <span
          v-if="!compact && index === displayImages.length - 1 && post.images.length > displayImages.length"
          class="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-semibold text-white"
        >+{{ post.images.length - displayImages.length }}</span>
      </a>
    </div>

    <p v-if="post.caption" :class="['whitespace-pre-line px-5 text-sm leading-relaxed text-ink/80', displayImages.length ? 'py-4' : 'pt-1', compact ? 'pb-5' : 'pb-4']">
      {{ post.caption }}
    </p>

    <footer
      v-if="(post.likeCount !== null && post.likeCount > 0) || (post.commentCount !== null && post.commentCount > 0) || (post.shareCount !== null && post.shareCount > 0) || (post.viewsCount !== null && post.viewsCount > 0)"
      class="flex flex-wrap gap-x-5 gap-y-1 border-t border-ink/10 px-5 py-3 text-xs text-ink/60"
    >
      <span v-if="post.likeCount !== null && post.likeCount > 0">{{ post.likeCount.toLocaleString() }} {{ post.source === 'facebook' ? 'reactions' : 'likes' }}</span>
      <span v-if="post.commentCount !== null && post.commentCount > 0">{{ post.commentCount.toLocaleString() }} comments</span>
      <span v-if="post.shareCount !== null && post.shareCount > 0">{{ post.shareCount.toLocaleString() }} shares</span>
      <span v-if="post.viewsCount !== null && post.viewsCount > 0">{{ post.viewsCount.toLocaleString() }} views</span>
    </footer>
  </article>
</template>

<script setup lang="ts">
import type { SocialPost } from '~/utils/socialPosts'

const props = defineProps<{
  post: SocialPost
  compact?: boolean
}>()

const displayImages = computed(() => props.post.images.slice(0, props.compact ? 1 : 4))
const dateLabel = computed(() => {
  if (!props.post.dateIso) return ''
  const date = new Date(`${props.post.dateIso.slice(0, 10)}T12:00:00`)
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(date)
})
</script>

<template>
  <article class="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
    <button
      class="group relative block aspect-square w-full overflow-hidden bg-ink/5 text-left"
      :aria-label="`View photo from ${photo.sourceLabel}`"
      @click="$emit('open')"
    >
      <img
        :src="photo.image"
        :alt="photo.alt || `Photo from ${photo.sourceLabel}`"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-10 text-left text-xs font-semibold text-white">
        {{ photo.sourceLabel }}
      </span>
    </button>
    <div class="p-4">
      <div class="flex items-start justify-between gap-2 text-xs">
        <p class="font-medium text-ink/70">{{ photo.author }}</p>
        <time v-if="photo.dateIso" :datetime="photo.dateIso" class="shrink-0 text-ink/55">{{ dateLabel }}</time>
        <span v-else class="shrink-0 text-ink/45">Date unavailable</span>
      </div>
      <p v-if="photo.caption" class="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-ink/80">{{ photo.caption }}</p>
      <div
        v-if="hasEngagement"
        class="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-ink/10 pt-3 text-xs text-ink/60"
      >
        <span v-if="photo.reactionsCount !== null && photo.reactionsCount > 0">{{ photo.reactionsCount.toLocaleString() }} reactions</span>
        <span v-if="photo.likesCount !== null && photo.likesCount > 0">{{ photo.likesCount.toLocaleString() }} likes</span>
        <span v-if="photo.commentsCount !== null && photo.commentsCount > 0">{{ photo.commentsCount.toLocaleString() }} comments</span>
        <span v-if="photo.sharesCount !== null && photo.sharesCount > 0">{{ photo.sharesCount.toLocaleString() }} shares</span>
        <span v-if="photo.viewsCount !== null && photo.viewsCount > 0">{{ photo.viewsCount.toLocaleString() }} views</span>
      </div>
      <a
        v-if="photo.postUrl"
        :href="photo.postUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="mt-3 inline-block text-xs font-semibold text-ember hover:underline"
      >View original post <span aria-hidden="true">&rarr;</span></a>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { SocialPhoto } from '~/utils/socialPhotos'

const props = defineProps<{ photo: SocialPhoto }>()
defineEmits<{ open: [] }>()

const hasEngagement = computed(() =>
  (props.photo.reactionsCount !== null && props.photo.reactionsCount > 0) ||
  (props.photo.likesCount !== null && props.photo.likesCount > 0) ||
  (props.photo.commentsCount !== null && props.photo.commentsCount > 0) ||
  (props.photo.sharesCount !== null && props.photo.sharesCount > 0) ||
  (props.photo.viewsCount !== null && props.photo.viewsCount > 0)
)
const dateLabel = computed(() => {
  if (!props.photo.dateIso) return ''
  const date = new Date(`${props.photo.dateIso.slice(0, 10)}T12:00:00`)
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date)
})
</script>

<template>
  <main>
    <PageIntro
      eyebrow="Videos"
      title="Rarely without his camera"
      description="Campaign videos, original music, comedy, and years of everyday moments."
    />
    <div class="wrap py-10">
      <div class="flex flex-wrap gap-2">
        <button v-for="t in tabs" :key="t" type="button" :aria-pressed="tab === t" :class="['rounded-full px-4 py-2 text-sm font-medium transition', tab === t ? 'bg-dusk text-white' : 'border border-dusk/20 bg-white hover:bg-sand']" @click="tab = t">
          {{ t }} <span class="opacity-60">{{ count(t) }}</span>
        </button>
      </div>
      <div class="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4" :aria-busy="loadingMore">
        <VideoCard v-for="(v, i) in visible" :key="v.source + v.id" :video="v" @play="idx = i" />
      </div>
      <p v-if="loadingMore" role="status" class="mt-6 text-center text-sm text-ink/60">Loading more videos&hellip;</p>
      <InfiniteScrollSentinel v-if="visible.length < shown.length" @visible="loadMore" />
      <VideoModal :video="idx === null ? null : visible[idx]" :has-prev="idx !== null && idx > 0" :has-next="idx !== null && idx < visible.length - 1" @close="idx = null" @prev="prev" @next="next" />
    </div>
  </main>
</template>
<script setup lang="ts">
import videos from '~/data/videos.json'
useSeoMeta({
  title: 'Videos | Scott P. Hannah',
  description: "Watch Scott Hannah's campaign videos, original music, comedy, and everyday moments.",
})
const tabs = ['All', 'NO BULL', 'Music', 'Tribute', 'TikTok']
const tab = ref('All')
const pageSize = 24
const limit = ref(pageSize)
const idx = ref<number | null>(null)
const loadingMore = ref(false)
const runtimeConfig = useRuntimeConfig()
const omittedVideoPaths = new Set(runtimeConfig.public.omittedVideoPaths)
const excludedVideoIds = new Set(runtimeConfig.public.excludedVideoIds)
const availableVideos = computed(() => videos.filter(v => !omittedVideoPaths.has(v.video) && !excludedVideoIds.has(v.id)))
const shown = computed(() => tab.value === 'All' ? availableVideos.value : availableVideos.value.filter(v => v.category === tab.value))
const visible = computed(() => shown.value.slice(0, limit.value))
const count = (t: string) => t === 'All' ? availableVideos.value.length : availableVideos.value.filter(v => v.category === t).length
const loadMore = () => {
  if (loadingMore.value || visible.value.length >= shown.value.length) return
  loadingMore.value = true
  limit.value += pageSize
  nextTick(() => { loadingMore.value = false })
}
const prev = () => {
  if (idx.value !== null && idx.value > 0) idx.value -= 1
}
const next = () => {
  if (idx.value !== null && idx.value < visible.value.length - 1) idx.value += 1
}
watch(tab, () => { limit.value = pageSize; idx.value = null })
</script>

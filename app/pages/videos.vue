<template>
  <main class="wrap py-16">
    <p class="eyebrow">Videos</p>
    <h1 class="h-display mt-2 text-5xl">Rarely without his camera</h1>
    <p class="mt-4 max-w-2xl text-ink/70">Campaign videos, original music, comedy, and years of everyday moments.</p>
    <div class="mt-8 flex flex-wrap gap-2">
      <button v-for="t in tabs" :key="t" :class="['rounded-full px-4 py-2 text-sm font-medium transition', tab === t ? 'bg-dusk text-white' : 'border border-dusk/20 bg-white hover:bg-sand']" @click="tab = t">
        {{ t }} <span class="opacity-60">{{ count(t) }}</span>
      </button>
    </div>
    <div class="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      <VideoCard v-for="(v, i) in visible" :key="v.source + v.id" :video="v" @play="idx = i" />
    </div>
    <div v-if="visible.length < shown.length" class="mt-10 text-center">
      <button class="btn-ghost" @click="limit += 24">Show more ({{ shown.length - visible.length }} left)</button>
    </div>
    <VideoModal :video="idx === null ? null : visible[idx]" :has-prev="idx !== null && idx > 0" :has-next="idx !== null && idx < visible.length - 1" @close="idx = null" @prev="prev" @next="next" />
  </main>
</template>
<script setup lang="ts">
import videos from '~/data/videos.json'
const tabs = ['All', 'NO BULL', 'Music', 'Tribute', 'TikTok']
const tab = ref('All')
const limit = ref(24)
const idx = ref<number | null>(null)
const runtimeConfig = useRuntimeConfig()
const omittedVideoPaths = new Set(runtimeConfig.public.omittedVideoPaths)
const excludedVideoIds = new Set(runtimeConfig.public.excludedVideoIds)
const availableVideos = computed(() => videos.filter(v => !omittedVideoPaths.has(v.video) && !excludedVideoIds.has(v.id)))
const shown = computed(() => tab.value === 'All' ? availableVideos.value : availableVideos.value.filter(v => v.category === tab.value))
const visible = computed(() => shown.value.slice(0, limit.value))
const count = (t: string) => t === 'All' ? availableVideos.value.length : availableVideos.value.filter(v => v.category === t).length
const prev = () => {
  if (idx.value !== null && idx.value > 0) idx.value -= 1
}
const next = () => {
  if (idx.value !== null && idx.value < visible.value.length - 1) idx.value += 1
}
watch(tab, () => { limit.value = 24; idx.value = null })
</script>

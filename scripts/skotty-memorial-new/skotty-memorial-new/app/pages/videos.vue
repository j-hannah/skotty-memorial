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
    <VideoModal :video="idx === null ? null : visible[idx]" :has-prev="idx !== null && idx > 0" :has-next="idx !== null && idx < visible.length - 1" @close="idx = null" @prev="idx!--" @next="idx!++" />
  </main>
</template>
<script setup lang="ts">
import baseVideos from '~/data/videos.json'
import familyVideos from '~/data/family-videos.json'
const videos: any[] = [...familyVideos, ...baseVideos]
const tabs = ['All', 'NO BULL', 'Music', 'Comedy & Fun', 'Tribute', 'TikTok', ...(familyVideos.length ? ['Family'] : [])]
const tab = ref('All')
const limit = ref(24)
const idx = ref<number | null>(null)
const shown = computed(() => tab.value === 'All' ? videos : videos.filter(v => v.category === tab.value))
const visible = computed(() => shown.value.slice(0, limit.value))
const count = (t: string) => t === 'All' ? videos.length : videos.filter(v => v.category === t).length
watch(tab, () => { limit.value = 24; idx.value = null })
</script>

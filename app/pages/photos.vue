<template>
  <main class="wrap py-16">
    <p class="eyebrow">Photos</p>
    <h1 class="h-display mt-2 text-5xl">Moments with Scotty</h1>
    <div v-if="!photos.length" class="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-ink/60">
      Photos will appear here after you run <code>npm run photos</code> (see README).
    </div>
    <div ref="gallery" class="mt-10 columns-2 gap-4 md:columns-3 lg:columns-4">
      <button v-for="(p, i) in visiblePhotos" :key="p.file" class="mb-4 block w-full overflow-hidden rounded-xl bg-ink/5" @click="cur = i">
        <img
          :src="p.thumb"
          :alt="p.alt || 'Scott'"
          :width="p.width"
          :height="p.height"
          :class="loadedPhotos.has(p.file) ? 'opacity-100' : 'opacity-0'"
          loading="lazy"
          decoding="async"
          class="block h-auto w-full transition duration-500 hover:scale-105"
          @load="markPhotoLoaded(p.file)"
          @error="markPhotoLoaded(p.file)"
        />
      </button>
    </div>
    <div v-if="visiblePhotos.length < photos.length" ref="sentinel" class="mt-8 flex justify-center">
      <button v-if="!autoLoadAvailable" class="btn-ghost" @click="loadMore">Load more photos</button>
      <span v-else class="sr-only" aria-live="polite">Scroll to load more photos</span>
    </div>
    <div v-if="cur !== null" class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" @click.self="cur = null">
      <button class="absolute left-3 text-5xl text-white/70 hover:text-white" aria-label="Previous" @click="step(-1)">&lsaquo;</button>
      <img :src="photos[cur].full" :alt="photos[cur].alt || 'Scott'" class="max-h-[92vh] max-w-full rounded-lg" />
      <button class="absolute right-3 text-5xl text-white/70 hover:text-white" aria-label="Next" @click="step(1)">&rsaquo;</button>
      <button class="absolute right-5 top-4 text-4xl text-white/80" aria-label="Close" @click="cur = null">&times;</button>
    </div>
  </main>
</template>
<script setup lang="ts">
import photos from '~/data/photos.json'
const batchSize = 48
const cur = ref<number | null>(null)
const visibleCount = ref(batchSize)
const visiblePhotos = computed(() => photos.slice(0, visibleCount.value))
const gallery = ref<HTMLElement | null>(null)
const loadedPhotos = reactive(new Set<string>())
const sentinel = ref<HTMLElement | null>(null)
const autoLoadAvailable = ref(false)
let photoObserver: IntersectionObserver | undefined
const markPhotoLoaded = (file: string) => loadedPhotos.add(file)
const loadMore = () => {
  visibleCount.value = Math.min(visibleCount.value + batchSize, photos.length)
}
const step = (d: number) => { cur.value = (cur.value! + d + photos.length) % photos.length }
const handleKeydown = (e: KeyboardEvent) => {
  if (cur.value === null) return
  if (e.key === 'Escape') cur.value = null
  if (e.key === 'ArrowLeft') step(-1)
  if (e.key === 'ArrowRight') step(1)
}
onMounted(() => {
  gallery.value?.querySelectorAll('img').forEach((image, index) => {
    const file = visiblePhotos.value[index]?.file
    if (file && image.complete) markPhotoLoaded(file)
  })
  if ('IntersectionObserver' in window) {
    autoLoadAvailable.value = true
    photoObserver = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) loadMore()
    }, { rootMargin: '700px 0px' })
    if (sentinel.value) photoObserver.observe(sentinel.value)
  }
  window.addEventListener('keydown', handleKeydown)
})
onBeforeUnmount(() => {
  photoObserver?.disconnect()
  window.removeEventListener('keydown', handleKeydown)
})
</script>

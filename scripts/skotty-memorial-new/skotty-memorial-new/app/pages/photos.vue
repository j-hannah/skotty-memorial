<template>
  <main class="wrap py-16">
    <p class="eyebrow">Photos</p>
    <h1 class="h-display mt-2 text-5xl">Moments with Scotty</h1>
    <div v-if="!photos.length" class="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-ink/60">
      Photos will appear here after you run <code>npm run photos</code> (see README).
    </div>
    <div class="mt-10 columns-2 gap-4 md:columns-3 lg:columns-4">
      <button v-for="(p, i) in photos" :key="p.file" class="mb-4 block w-full overflow-hidden rounded-xl" @click="cur = i">
        <img :src="p.thumb" :alt="p.alt || 'Scott'" loading="lazy" class="w-full transition duration-500 hover:scale-105" />
      </button>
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
const cur = ref<number | null>(null)
const step = (d: number) => { cur.value = (cur.value! + d + photos.length) % photos.length }
onMounted(() => {
  const k = (e: KeyboardEvent) => {
    if (cur.value === null) return
    if (e.key === 'Escape') cur.value = null
    if (e.key === 'ArrowLeft') step(-1)
    if (e.key === 'ArrowRight') step(1)
  }
  window.addEventListener('keydown', k)
  onBeforeUnmount(() => window.removeEventListener('keydown', k))
})
</script>

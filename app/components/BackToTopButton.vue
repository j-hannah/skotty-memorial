<template>
  <button
    v-if="visible"
    type="button"
    aria-label="Back to top"
    title="Back to top"
    class="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-dusk text-2xl text-white shadow-lg transition hover:bg-ink sm:bottom-7 sm:right-7"
    @click="backToTop"
  >
    <span aria-hidden="true">&uarr;</span>
  </button>
</template>

<script setup lang="ts">
const visible = ref(false)

const updateVisibility = () => {
  visible.value = window.scrollY > 400
}

const backToTop = () => {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  window.scrollTo({ top: 0, behavior })
}

onMounted(() => {
  updateVisibility()
  window.addEventListener('scroll', updateVisibility, { passive: true })
})

onBeforeUnmount(() => window.removeEventListener('scroll', updateVisibility))
</script>

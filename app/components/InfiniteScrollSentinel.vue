<template>
  <div ref="sentinel" aria-hidden="true" class="h-px" />
</template>

<script setup lang="ts">
const emit = defineEmits<{
  visible: []
}>()

const sentinel = ref<HTMLDivElement | null>(null)
let observer: IntersectionObserver | null = null

onMounted(() => {
  if (!sentinel.value) return

  observer = new IntersectionObserver(
    entries => {
      if (entries.some(entry => entry.isIntersecting)) emit('visible')
    },
    { rootMargin: '500px 0px' },
  )
  observer.observe(sentinel.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

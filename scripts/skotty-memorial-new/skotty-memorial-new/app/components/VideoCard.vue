<template>
  <button class="group block w-full text-left" @click="$emit('play')">
    <span class="relative block overflow-hidden rounded-xl bg-sand shadow-sm transition group-hover:shadow-lg">
      <img :src="video.thumbnail" alt="" loading="lazy" :class="['w-full object-cover transition duration-500 group-hover:scale-105', video.source === 'youtube' || video.landscape ? 'aspect-video' : 'aspect-[3/4]']" />
      <span class="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/25">
        <span class="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-dusk opacity-90 shadow">&#9654;</span>
      </span>
    </span>
    <span class="mt-2 block truncate text-sm font-medium">{{ video.title }}</span>
  </button>
</template>
<script setup lang="ts">
defineProps<{ video: any }>()
defineEmits(['play'])
</script>

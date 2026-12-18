<template>
  <footer class="mt-28 bg-dusk py-14 text-center text-white/80">
    <p class="h-display text-3xl text-white">Scott Patrick Hannah</p>
    <p class="mt-2 text-sm tracking-widest">{{ site.born }} &ndash; {{ site.died }}</p>
    <p class="mx-auto mt-6 max-w-md italic text-white/70">He never knew a stranger.</p>
    <nav class="mt-8 flex flex-wrap justify-center gap-6 text-sm">
      <NuxtLink to="/story">His Story</NuxtLink><NuxtLink to="/videos">Videos</NuxtLink><NuxtLink to="/photos">Photos</NuxtLink><NuxtLink to="/social">Social</NuxtLink>
      <NuxtLink to="/remembering">Remembering</NuxtLink><NuxtLink to="/give-back">Give Back</NuxtLink>
    </nav>
  </footer>
</template>
<script setup lang="ts">
import site from '~/data/site.json'
</script>

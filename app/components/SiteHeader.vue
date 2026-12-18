<template>
  <header :class="['sticky top-0 z-40 transition', scrolled ? 'bg-paper/90 shadow-sm backdrop-blur' : 'bg-transparent']">
    <div class="wrap flex items-center justify-between py-4">
      <NuxtLink to="/" class="h-display text-xl">Scotty <span class="text-ember">&middot;</span> Hannah</NuxtLink>
      <nav class="hidden items-center gap-7 text-sm font-medium md:flex">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="transition hover:text-ember" active-class="text-ember">{{ l.label }}</NuxtLink>
      </nav>
      <button class="md:hidden" @click="open = !open" aria-label="Menu"><span class="text-2xl">{{ open ? '\u00d7' : '\u2630' }}</span></button>
    </div>
    <nav v-if="open" class="border-t border-ink/10 bg-paper px-5 pb-5 md:hidden">
      <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="block py-3 text-lg" @click="open = false">{{ l.label }}</NuxtLink>
    </nav>
  </header>
</template>
<script setup lang="ts">
const open = ref(false)
const scrolled = ref(false)
const route = useRoute()
watch(() => route.path, () => { open.value = false })
onMounted(() => { const f = () => (scrolled.value = window.scrollY > 20); f(); window.addEventListener('scroll', f, { passive: true }) })
const links = [
  { to: '/story', label: 'His Story' },
  { to: '/videos', label: 'Videos' },
  { to: '/photos', label: 'Photos' },
  { to: '/social', label: 'Social' },
  { to: '/remembering', label: 'Remembering' },
  { to: '/give-back', label: 'Give Back' }
]
</script>

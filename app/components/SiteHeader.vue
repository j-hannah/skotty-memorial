<template>
  <header :class="['sticky top-0 z-40 transition', scrolled || open ? 'bg-paper/90 text-ink shadow-sm backdrop-blur' : route.path === '/' ? 'bg-transparent text-white' : 'bg-transparent text-ink']">
    <div class="wrap flex items-center justify-between py-4">
      <NuxtLink to="/" class="h-display text-xl">Scotty <span :class="scrolled || route.path !== '/' ? 'text-ember' : 'text-white/70'">&middot;</span> Hannah</NuxtLink>
      <nav aria-label="Primary navigation" class="hidden items-center gap-7 text-sm font-medium md:flex">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" :class="['transition', route.path === '/' && !scrolled ? 'hover:text-white/70' : 'hover:text-ember']" active-class="text-ember">{{ l.label }}</NuxtLink>
      </nav>
      <button type="button" class="md:hidden" :aria-label="open ? 'Close navigation' : 'Open navigation'" aria-controls="mobile-nav" :aria-expanded="open" @click="open = !open"><span class="text-2xl">{{ open ? '\u00d7' : '\u2630' }}</span></button>
    </div>
    <nav v-if="open" id="mobile-nav" aria-label="Mobile navigation" class="border-t border-ink/10 bg-paper px-5 pb-5 text-ink md:hidden">
      <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="block py-3 text-lg transition hover:text-ember" @click="open = false">{{ l.label }}</NuxtLink>
    </nav>
  </header>
</template>
<script setup lang="ts">
const open = ref(false)
const scrolled = ref(false)
const route = useRoute()
watch(() => route.path, () => { open.value = false })
const updateScrollState = () => { scrolled.value = window.scrollY > 20 }
onMounted(() => { updateScrollState(); window.addEventListener('scroll', updateScrollState, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', updateScrollState))
const links = [
  { to: '/story', label: 'His Story' },
  { to: '/videos', label: 'Videos' },
  { to: '/photos', label: 'Photos' },
  { to: '/social', label: 'Social' },
  { to: '/remembering', label: 'Remembering' },
  { to: '/give-back', label: 'Give Back' }
]
</script>

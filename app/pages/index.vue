<template>
  <main>
    <section class="relative isolate overflow-hidden bg-[#49375f] text-white">
      <div class="absolute inset-0 -z-10 bg-[linear-gradient(135deg,#49375f_0%,#88799d_72%,#d8b15e_100%)] opacity-95"></div>
      <div class="absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-[#f0d18b]/30 blur-3xl"></div>
      <div class="wrap grid items-center gap-12 py-20 md:grid-cols-5 md:py-28">
        <div class="animate-rise md:col-span-3">
          <p class="eyebrow !text-white/70">In loving memory</p>
          <h1 class="h-display mt-4 whitespace-nowrap text-[min(9vw,4.5rem)] leading-[1.05] md:text-[min(5.5vw,4.5rem)]">Scott P. Hannah</h1>
          <p class="mt-5 text-lg tracking-widest text-white/80">{{ site.born }} &ndash; {{ site.died }}</p>
          <p class="h-display mt-8 max-w-lg text-2xl italic text-white/90">{{ site.tagline }}</p>
          <div class="mt-10 flex flex-wrap gap-3">
            <NuxtLink to="/story" class="inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-dusk hover:bg-sand">Read his story</NuxtLink>
            <NuxtLink to="/videos" class="inline-flex rounded-full border border-white/50 px-6 py-3 text-sm font-semibold hover:bg-white/10">Watch his videos</NuxtLink>
          </div>
        </div>
        <div class="md:col-span-2">
          <div class="relative aspect-[4/5] w-full rotate-2 overflow-hidden rounded-3xl shadow-2xl ring-8 ring-white/10" @mouseenter="pauseSlideshow" @mouseleave="startSlideshow">
            <Transition name="home-photo">
              <img :key="homePhotos[currentPhoto]" :src="homePhotos[currentPhoto]" alt="Scott" class="absolute inset-0 h-full w-full object-cover" />
            </Transition>
          </div>
        </div>
      </div>
    </section>

    <section class="wrap py-20 text-center">
      <p class="h-display mx-auto max-w-3xl text-3xl leading-snug text-dusk sm:text-4xl">
        &ldquo;Scott never knew a stranger. He loved to make people laugh, and he was a friend to all.&rdquo;
      </p>
    </section>

    <section class="wrap mb-16" aria-labelledby="on-this-day-heading">
      <div class="rounded-3xl bg-sand p-6 sm:p-9">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="eyebrow">From the archives</p>
            <h2 id="on-this-day-heading" class="h-display mt-2 text-3xl">On this day</h2>
            <p class="mt-2 text-sm text-ink/65">Posts Scott shared on this date in years past.</p>
          </div>
          <NuxtLink to="/social" class="text-sm font-semibold text-ember hover:underline">Explore all social posts &rarr;</NuxtLink>
        </div>
        <p v-if="onThisDayLoading" class="mt-6 text-sm text-ink/60">Looking through the archives&hellip;</p>
        <p v-else-if="onThisDayError" class="mt-6 text-sm text-ink/70">Today&rsquo;s archive could not be loaded. Please try the social feed instead.</p>
        <p v-else-if="!onThisDayPosts.length" class="mt-6 text-sm text-ink/70">No posts were found for this date. Browse the full social archive to explore more memories.</p>
        <div v-else class="mt-6 grid gap-4 md:grid-cols-3">
          <SocialPostCard v-for="post in onThisDayPosts" :key="post.id" :post="post" compact />
        </div>
      </div>
    </section>

    <section class="wrap">
      <p class="eyebrow">Explore</p>
      <h2 class="h-display mt-2 text-3xl">A life, in chapters</h2>
      <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink v-for="c in chapters" :key="c.to" :to="c.to" class="group rounded-2xl border border-ink/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
          <span class="text-3xl">{{ c.icon }}</span>
          <h3 class="h-display mt-4 text-xl">{{ c.title }}</h3>
          <p class="mt-2 text-sm text-ink/70">{{ c.text }}</p>
          <span class="mt-4 inline-block text-sm font-semibold text-ember">{{ c.cta }} &rarr;</span>
        </NuxtLink>
      </div>
    </section>

    <section class="wrap mt-24">
      <div class="flex items-end justify-between">
        <div><p class="eyebrow">Watch</p><h2 class="h-display mt-2 text-3xl">In his own words</h2></div>
        <NuxtLink to="/videos" class="text-sm font-semibold text-ember">All videos &rarr;</NuxtLink>
      </div>
      <div class="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
        <VideoCard v-for="(v, i) in featured" :key="v.id" :video="v" @play="idx = i" />
      </div>
      <VideoModal :video="idx === null ? null : featured[idx]" :has-prev="idx !== null && idx > 0" :has-next="idx !== null && idx < featured.length - 1" @close="idx = null" @prev="prev" @next="next" />
    </section>

    <section class="wrap mt-24">
      <p class="eyebrow">Timeline</p>
      <h2 class="h-display mt-2 text-3xl">Moments that mattered</h2>
      <ol class="relative mt-10 border-l-2 border-ember/40 pl-8">
        <li v-for="e in events" :key="e.title" class="relative pb-10 last:pb-0">
          <span class="absolute -left-[41px] top-1.5 h-4 w-4 rounded-full border-4 border-paper bg-ember"></span>
          <p class="text-xs font-semibold uppercase tracking-widest text-ember">{{ e.label }}</p>
          <h3 class="h-display text-xl">{{ e.title }}</h3>
          <p class="mt-1 max-w-xl text-ink/70">{{ e.text }}</p>
        </li>
      </ol>
    </section>

    <section class="wrap mt-24">
      <div class="rounded-3xl bg-sand p-8 sm:p-12">
        <p class="eyebrow">Obituary</p>
        <h2 class="h-display mt-2 text-3xl">Scott P. &ldquo;Tater Tot&rdquo; Hannah</h2>
        <div class="mt-6 grid gap-6 text-[15px] leading-relaxed text-ink/80 md:grid-cols-2">
          <p v-for="(p, i) in obit" :key="i">{{ p }}</p>
        </div>
        <p class="mt-6 text-[15px] leading-relaxed text-ink/80">
          Scott is laid to rest at Greenlawn Cemetery in South Charleston, Ohio.
          <NuxtLink to="/graveside" class="font-semibold text-ember underline underline-offset-2">Visiting Scott &rarr;</NuxtLink>
        </p>
      </div>
    </section>

    <section class="wrap mt-24 text-center">
      <h2 class="h-display text-3xl">Carry his kindness forward</h2>
      <p class="mx-auto mt-3 max-w-xl text-ink/70">The Scott Hannah Memorial Scholarship, with the 4-H Foundation, rewards people who serve their communities.</p>
      <NuxtLink to="/give-back" class="btn mt-6">Give back</NuxtLink>
    </section>
  </main>
</template>
<script setup lang="ts">
import site from '~/data/site.json'
import events from '~/data/events.json'
import obituary from '~/data/obituary.json'
import videos from '~/data/videos.json'
import type { SocialPost } from '~/utils/socialPosts'
const obit = obituary.text.split('\n\n').slice(0, 3)
const homePhotos = [
  '/photos/favs/scott-hannah-1.jpg',
  '/photos/favs/scott-hannah-2.jpeg',
  '/photos/favs/scott-hannah-3.jpeg',
  '/photos/favs/scott-hannah-4.JPG',
  '/photos/favs/scott-hannah-5.jpeg',
  '/photos/favs/scott-hannah-6.jpeg'
] as const
const currentPhoto = ref(0)
const idx = ref<number | null>(null)
const onThisDayPosts = ref<SocialPost[]>([])
const onThisDayLoading = ref(true)
const onThisDayError = ref(false)
const pick = ['Hold On to Tomorrow', 'Help Me', 'Playing Piano', 'Memorial Video']
const runtimeConfig = useRuntimeConfig()
const omittedVideoPaths = new Set(runtimeConfig.public.omittedVideoPaths)
const excludedVideoIds = new Set(runtimeConfig.public.excludedVideoIds)
const featured = computed(() => {
  const availableVideos = videos.filter(v => !omittedVideoPaths.has(v.video) && !excludedVideoIds.has(v.id))
  const f = pick.map(p => availableVideos.find(v => v.title.includes(p))).filter(Boolean) as any[]
  return f.length ? f : availableVideos.slice(0, 4)
})
const prev = () => {
  if (idx.value !== null && idx.value > 0) idx.value -= 1
}
const next = () => {
  if (idx.value !== null && idx.value < featured.value.length - 1) idx.value += 1
}
const preloadNextPhoto = () => {
  const image = new Image()
  image.src = homePhotos[(currentPhoto.value + 1) % homePhotos.length] ?? homePhotos[0]
}
let slideshowTimer: ReturnType<typeof setInterval> | undefined
const pauseSlideshow = () => {
  if (slideshowTimer) clearInterval(slideshowTimer)
  slideshowTimer = undefined
}
const startSlideshow = () => {
  if (slideshowTimer || homePhotos.length <= 1) return
  slideshowTimer = setInterval(() => {
    currentPhoto.value = (currentPhoto.value + 1) % homePhotos.length
    preloadNextPhoto()
  }, 8000)
}
onMounted(() => {
  void loadOnThisDayPosts()
  if (homePhotos.length > 1) {
    preloadNextPhoto()
    startSlideshow()
  }
})

const loadOnThisDayPosts = async () => {
  const today = new Date()
  const monthDay = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  try {
    onThisDayPosts.value = await $fetch<SocialPost[]>('/api/social/on-this-day', {
      query: { monthDay, year: today.getFullYear() }
    })
  } catch (error) {
    console.error('Could not load On this day social posts.', error)
    onThisDayError.value = true
  } finally {
    onThisDayLoading.value = false
  }
}

onBeforeUnmount(pauseSlideshow)
const chapters = [
  { to: '/story#no-bull', icon: '\u{1F4E3}', title: 'The NO BULL Guys', text: 'From a school video to national TV, standing up to bullying.', cta: 'Read' },
  { to: '/story#creative', icon: '\u{1F3B9}', title: 'Music & Creativity', text: 'Piano, songs, comedy, and always a camera in hand.', cta: 'Read' },
  { to: '/story#cancer', icon: '\u{1F397}\uFE0F', title: 'Cancer Journey', text: 'In Scott\'s own words: strength, gratitude and hope.', cta: 'Watch' },
  { to: '/remembering', icon: '\u{1F54A}\uFE0F', title: 'Remembering Scott', text: 'Stories from friends and family who loved him.', cta: 'Read' }
]
</script>
<style scoped>
.home-photo-enter-active,
.home-photo-leave-active {
  transition: opacity 2.5s ease-in-out;
}

.home-photo-enter-from,
.home-photo-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .home-photo-enter-active,
  .home-photo-leave-active {
    transition-duration: 0s;
  }
}
</style>

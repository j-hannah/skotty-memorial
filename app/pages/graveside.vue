<template>
  <main>
    <section class="bg-dusk text-white">
      <div class="wrap grid items-center gap-10 py-16 md:grid-cols-2 md:py-20">
        <div>
          <p class="eyebrow !text-white/70">Remembering Tater Tot</p>
          <h1 class="h-display mt-4 text-4xl leading-tight sm:text-5xl">{{ cameFromVisit ? 'Thank you for visiting Scott' : 'Visiting Scott' }}</h1>
          <p v-if="cameFromVisit" class="mt-6 max-w-xl text-lg leading-relaxed text-white/85">It means so much that you stopped by to remember him. Whether you knew Scott or are just getting to know him, we&rsquo;re glad you&rsquo;re here.</p>
          <p v-else class="mt-6 max-w-xl text-lg leading-relaxed text-white/85">Find information about visiting Scott&rsquo;s resting place and spend some time remembering him.</p>
          <p v-if="cameFromVisit" class="mt-4 max-w-xl text-sm leading-relaxed text-white/75">If you&rsquo;d like, scan the QR code each time you visit to help our family keep a simple count of visits.</p>
          <NuxtLink to="/story" class="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-dusk hover:bg-sand">Get to know Scott</NuxtLink>
        </div>
        <img src="/photos/favs/scott-hannah-1.jpg" alt="Scott Hannah" class="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl" />
      </div>
    </section>

    <div class="wrap max-w-4xl space-y-16 py-16">
      <section aria-labelledby="did-you-know">
        <p class="eyebrow">A little about Scott</p>
        <h2 id="did-you-know" class="h-display mt-2 text-3xl">Did you know?</h2>
        <div class="mt-5 rounded-3xl bg-sand p-7 sm:p-9">
          <p class="h-display text-2xl leading-snug text-dusk" aria-live="polite">{{ facts[factIndex] }}</p>
          <button type="button" class="mt-6 text-sm font-semibold text-ember hover:underline" @click="nextFact">Tell me another &rarr;</button>
        </div>
      </section>

      <section aria-labelledby="location">
        <p class="eyebrow">Visiting Scott</p>
        <h2 id="location" class="h-display mt-2 text-3xl">A place to remember</h2>
        <p class="mt-4 leading-relaxed text-ink/75">Scott is laid to rest at Greenlawn Cemetery in South Charleston, Clark County, Ohio.</p>
        <p class="mt-3 leading-relaxed text-ink/75">Find a Grave lists coordinates of 39.8333459, -83.6343375 for his memorial. Locations may be approximate.</p>
        <div class="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
          <a href="https://maps.google.com/maps?q=39.8333459,-83.6343375" target="_blank" rel="noopener" class="text-ember hover:underline">Open the map &rarr;</a>
          <a href="https://www.findagrave.com/memorial/247404853/scott-patrick-hannah" target="_blank" rel="noopener" class="text-ember hover:underline">View his Find a Grave memorial &rarr;</a>
        </div>
      </section>

      <section aria-labelledby="cemetery-guidelines" class="rounded-3xl border border-ink/10 bg-white p-7 sm:p-9">
        <p class="eyebrow">A note for visitors</p>
        <h2 id="cemetery-guidelines" class="h-display mt-2 text-3xl">Greenlawn&rsquo;s decoration guidelines</h2>
        <p class="mt-4 leading-relaxed text-ink/75">The village asks visitors to keep decorations on or affixed to the monument so the grounds can be mowed.</p>
        <ul class="mt-4 list-disc space-y-2 pl-5 text-ink/75">
          <li>Please don&rsquo;t leave glassware or mulch on or around a grave, or plant flowers or shrubs.</li>
          <li>Spring and fall cleanups occur after March 15 and October 15. Items on the ground are removed; items resting on the monument remain.</li>
          <li>Holiday decorations are removed seven days after the holiday. Removed items are held for ten working days.</li>
          <li>Fencing, borders and shepherd hooks aren&rsquo;t allowed. The village discourages leaving valuable or sentimental items because they could be lost, stolen or damaged.</li>
        </ul>
        <p class="mt-5 text-sm text-ink/70">Rules are also posted at the cemetery. For the complete and current guidelines, see the <a href="https://villageofsouthcharleston.org/greenlawn-cemetery" target="_blank" rel="noopener" class="font-semibold text-ember underline">village&rsquo;s cemetery page</a> or call <a href="tel:+19374628888" class="font-semibold text-ember underline">937-462-8888</a>.</p>
      </section>

      <section class="rounded-3xl bg-sand p-8 text-center sm:p-10">
        <h2 class="h-display text-3xl">Keep his memory close</h2>
        <p class="mx-auto mt-3 max-w-xl text-ink/70">If you have a story about Scott, we&rsquo;d love to hear it. Or spend a little time exploring the moments he shared.</p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <NuxtLink to="/remembering#share-memory" class="btn">Share a memory</NuxtLink>
          <NuxtLink to="/photos" class="btn-ghost">See photos</NuxtLink>
          <NuxtLink to="/videos" class="btn-ghost">Watch his videos</NuxtLink>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { getVisitBrowserId, setVisitBrowserId, trackVisitRequest } from '~/utils/visitBrowser'

useSeoMeta({
  title: 'Visiting Scott | Scott P. Hannah',
  description: 'Remember Scott Hannah and find information for visiting him at Greenlawn Cemetery.',
})

const facts = [
  'Scott was born in Rome, New York, and moved with his family to Ohio on his fifth birthday. He spent about two years in Huber Heights before moving to South Charleston.',
  'Scott and his friend Tyler became the NO BULL Guys, sharing a message of kindness and standing up to bullying.',
  'Scott played piano, wrote music, and worked as a videographer.',
  'At Southeastern High School, Scott ran track and cross country, played in the marching band, sang in choir, and took part in musicals.',
  'Scott loved music festivals, traveling, and spending time with family and friends.',
  'Scott adored his dog Harper and loved making people laugh.',
]
const factIndex = ref(0)
function nextFact() {
  factIndex.value = (factIndex.value + 1 + Math.floor(Math.random() * (facts.length - 1))) % facts.length
}

const route = useRoute()
const router = useRouter()
const cameFromVisit = ref(route.query.from === 'qr')
let recorded = false
let recording = false
let qrVisit = false
let active = false

async function recordVisit() {
  if (!qrVisit || recorded || recording) return
  recording = true
  try {
    let browserId = getVisitBrowserId()
    if (!browserId) {
      browserId = crypto.randomUUID()
      setVisitBrowserId(browserId)
    }
    if (getVisitBrowserId() !== browserId) throw new Error('The visit counter cookie could not be saved.')
    const request = $fetch<{ counted: boolean }>('/api/visits', { method: 'POST' })
    trackVisitRequest(request)
    const result = await request
    recorded = true
    qrVisit = false
    if (window.location.pathname === '/graveside' && window.history.state?.scottQrVisit === true) {
      window.history.replaceState({ ...window.history.state, scottQrVisit: false }, '')
    }
    if (result.counted && window.getCkyConsent?.().categories?.analytics === true) setVisitBrowserId(browserId)
    if (result.counted) refreshNuxtData('qr-visit-total')
  } catch (error) {
    console.error('Could not record the QR visit.', error)
  } finally {
    recording = false
  }
}

function checkConsent() {
  const consent = window.getCkyConsent?.()
  if (consent?.isUserActionCompleted && consent.categories?.analytics === true) void recordVisit()
}

function onConsentUpdate(event: Event) {
  const detail = (event as CustomEvent<{ accepted?: string[] }>).detail
  if (detail?.accepted?.includes('analytics')) void recordVisit()
}

onMounted(async () => {
  active = true
  factIndex.value = Math.floor(Math.random() * facts.length)
  qrVisit = route.query.from === 'qr' || window.history.state?.scottQrVisit === true
  cameFromVisit.value = qrVisit || window.history.state?.scottGravesideArrival === true
  if (route.query.from === 'qr') {
    const query = { ...route.query }
    delete query.from
    try {
      await router.replace({ path: route.path, query, hash: route.hash, state: { scottQrVisit: true, scottGravesideArrival: true } })
    } catch (error) {
      console.error('Could not clean the QR visit URL.', error)
    }
  }
  if (!active) return
  document.addEventListener('cookieyes_banner_load', checkConsent)
  document.addEventListener('cookieyes_consent_update', onConsentUpdate)
  checkConsent()
})

onBeforeUnmount(() => {
  active = false
  document.removeEventListener('cookieyes_banner_load', checkConsent)
  document.removeEventListener('cookieyes_consent_update', onConsentUpdate)
})
</script>

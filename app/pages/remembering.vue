<template>
  <main>
    <PageIntro
      eyebrow="Remembering"
      title="Words from those who loved him"
      description="Stories and memories from family, friends, and everyone whose life Scott touched."
    />
    <div class="wrap py-10">
    <div v-if="approved.length" class="mt-10 grid gap-6 md:grid-cols-2">
      <figure v-for="m in approved" :key="m.name" class="rounded-2xl border border-ink/10 bg-white p-7">
        <blockquote class="h-display text-xl leading-snug text-dusk">&ldquo;{{ m.text }}&rdquo;</blockquote>
        <figcaption class="mt-4 text-sm font-medium text-ink/60">&mdash; {{ m.name }}</figcaption>
      </figure>
    </div>
    <p v-else class="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-ink/60">No memories are available to display just yet.</p>
    <div class="mt-12 rounded-3xl bg-sand p-8 text-center">
      <h2 class="h-display text-2xl">Share a memory of Scott</h2>
      <p class="mt-2 text-ink/70">A story, a photo, a funny moment. It all helps keep him with us.</p>
      <p class="mt-5 inline-flex rounded-full border border-dusk/15 bg-white px-4 py-2 text-sm font-semibold text-dusk">Coming soon</p>
    </div>
    <section class="mt-20">
      <h2 class="h-display text-3xl">In the news</h2>
      <ul class="mt-6 divide-y divide-ink/10">
        <li v-for="n in items" :key="n.url" class="py-4">
          <a :href="n.url" target="_blank" rel="noopener" class="font-medium text-dusk hover:text-ember">{{ n.title }}</a>
          <p class="text-sm text-ink/50">{{ n.source }}<span v-if="n.date"> &middot; {{ n.date }}</span></p>
        </li>
      </ul>
    </section>
    </div>
  </main>
</template>
<script setup lang="ts">
import memories from '~/data/memories.json'
import news from '~/data/news.json'
useSeoMeta({
  title: 'Remembering Scott | Scott P. Hannah',
  description: 'Read memories from family and friends, and share a story about Scott Hannah.',
})
const approved = memories.filter(m => m.approved)
const items = [...news].sort((a, b) => (a.date < b.date ? 1 : -1))
</script>

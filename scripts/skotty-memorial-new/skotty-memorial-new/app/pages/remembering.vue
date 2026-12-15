<template>
  <main class="wrap py-16">
    <p class="eyebrow">Remembering</p>
    <h1 class="h-display mt-2 text-5xl">Words from those who loved him</h1>
    <div v-if="approved.length" class="mt-10 grid gap-6 md:grid-cols-2">
      <figure v-for="m in approved" :key="m.name" class="rounded-2xl border border-ink/10 bg-white p-7">
        <blockquote class="h-display text-xl leading-snug text-dusk">&ldquo;{{ m.text }}&rdquo;</blockquote>
        <figcaption class="mt-4 text-sm font-medium text-ink/60">&mdash; {{ m.name }}</figcaption>
      </figure>
    </div>
    <p v-else class="mt-8 rounded-2xl border border-dashed border-ink/20 p-8 text-ink/60">Memories will appear here once approved (set <code>approved: true</code> in data/memories.json).</p>
    <div class="mt-12 rounded-3xl bg-sand p-8 text-center">
      <h2 class="h-display text-2xl">Share a memory of Scott</h2>
      <p class="mt-2 text-ink/70">A story, a photo, a funny moment. It all helps keep him with us.</p>
      <a :href="site.shareMemoryUrl" class="btn mt-5">Send a memory</a>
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
  </main>
</template>
<script setup lang="ts">
import memories from '~/data/memories.json'
import news from '~/data/news.json'
import site from '~/data/site.json'
const approved = memories.filter(m => m.approved)
const items = [...news].sort((a, b) => (a.date < b.date ? 1 : -1))
</script>

<template>
  <main>
    <section class="bg-sand py-16">
      <div class="wrap">
        <p class="eyebrow">Give back</p>
        <h1 class="h-display mt-2 text-5xl">Carry Scott&rsquo;s kindness forward</h1>
        <p class="mt-6 max-w-3xl text-lg leading-relaxed text-ink/75">
          Scott spoke up against bullying and knew firsthand how support can help families facing cancer. Consider giving to one of these causes in his memory.
        </p>
      </div>
    </section>
    <section class="wrap py-14">
      <h2 class="h-display text-3xl">Ways to make a difference</h2>
      <div class="mt-7 grid gap-5 md:grid-cols-2">
        <section class="flex flex-col rounded-2xl border border-ink/10 bg-white p-6">
          <h3 class="h-display text-2xl">Gala of Hope</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">The Gala of Hope helped Scott with rent during chemotherapy. Supporting the foundation can help other people and families facing cancer.</p>
          <a :href="site.galaDonate" target="_blank" rel="noopener" class="btn mt-5 self-start">Donate to Gala of Hope</a>
        </section>

        <section class="flex flex-col rounded-2xl border border-ink/10 bg-white p-6">
          <h3 class="h-display text-2xl">Cancer research</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">Give to a cancer research organization or campaign advancing better treatments and hope for patients.</p>
        </section>

        <section class="flex flex-col rounded-2xl border border-ink/10 bg-white p-6">
          <h3 class="h-display text-2xl">Anti-bullying campaigns</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">Support a campaign helping young people build safer, kinder communities, and carry forward Scott&rsquo;s work with the NO BULL Challenge.</p>
        </section>

        <section class="flex flex-col rounded-2xl border border-ink/10 bg-sand p-6">
          <h3 class="h-display text-2xl">Scott Hannah Memorial Scholarship</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">The scholarship, in partnership with the 4-H Foundation, rewards people who serve their communities.</p>
        </section>
      </div>
    </section>
  </main>
</template>
<script setup lang="ts">
import site from '~/data/site.json'
</script>

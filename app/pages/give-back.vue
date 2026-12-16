<template>
  <main class="wrap py-16">
    <p class="eyebrow">Give back</p>
    <h1 class="h-display mt-2 text-5xl">Carry Scott&rsquo;s kindness forward</h1>
    <div class="mt-10 max-w-4xl">
      <div class="prose prose-lg max-w-none">
        <p>Just months after his victory over cancer, Scott Hannah was found murdered in his home on November 27th, 2022. He was a 2013 graduate of Southeastern High School in South Charleston, Ohio. He was a member of the Marching Band, FCCLA, and the Track and Cross Country teams where his 5K record stands to this day. He was altogether a fun-loving, creative spirit who played piano, wrote music, and worked as a videographer.</p>
        <p>A large part of Scott&rsquo;s legacy was his time serving with his friend as National Spokespeople for the Great American NO BULL Challenge. Together, they were known as the &ldquo;No Bull Guys&rdquo;. They spent years traveling the country and speaking at events and assemblies about bullying. Through these early ventures, he earned many awards and accolades, including the Prudential Spirit of Community Award and the Megan Meier Foundation Memorial Scholarship.</p>
        <p>Scott was a loving son, brother, grandson, uncle, and friend. He never knew a stranger, loved to make people laugh, and was a friend to all.</p>
      </div>

      <p class="mt-8 max-w-3xl text-lg leading-relaxed text-ink/75">If you&rsquo;d like to honor Scott&rsquo;s memory with a gift, consider supporting the causes he cared about: helping people facing cancer, standing up to bullying, and serving our communities.</p>

      <div class="mt-8 grid gap-5 md:grid-cols-2">
        <section class="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 class="h-display text-2xl">Gala of Hope</h2>
          <p class="mt-3 leading-relaxed text-ink/75">The Gala of Hope helped Scott with rent during chemotherapy. Supporting the foundation can help other people and families facing cancer.</p>
          <a :href="site.galaDonate" target="_blank" rel="noopener" class="btn mt-5">Donate to Gala of Hope</a>
        </section>

        <section class="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 class="h-display text-2xl">Cancer research</h2>
          <p class="mt-3 leading-relaxed text-ink/75">Give to a cancer research organization or campaign advancing better treatments and hope for patients.</p>
        </section>

        <section class="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 class="h-display text-2xl">Anti-bullying campaigns</h2>
          <p class="mt-3 leading-relaxed text-ink/75">Support a campaign helping young people build safer, kinder communities, and carry forward Scott&rsquo;s work with the NO BULL Challenge.</p>
        </section>

        <section class="rounded-2xl border border-ink/10 bg-sand p-6">
          <h2 class="h-display text-2xl">Scott Hannah Memorial Scholarship</h2>
          <p class="mt-3 leading-relaxed text-ink/75">The scholarship, in partnership with the 4-H Foundation, rewards people who serve their communities.</p>
        </section>
      </div>
    </div>
  </main>
</template>
<script setup lang="ts">
import site from '~/data/site.json'
</script>

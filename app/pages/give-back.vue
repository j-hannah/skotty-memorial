<template>
  <main class="wrap py-16">
    <p class="eyebrow">Give back</p>
    <h1 class="h-display mt-2 text-5xl">Scott Hannah Memorial Scholarship</h1>
    <div class="mt-10 grid gap-10 lg:grid-cols-5">
      <div class="prose prose-lg max-w-none lg:col-span-3">
        <p>Just months after his victory over cancer, Scott Hannah was found murdered in his home on November 27th, 2022. He was a 2013 graduate of Southeastern High School in South Charleston, Ohio. He was a member of the Marching Band, FCCLA, and the Track and Cross Country teams where his 5K record stands to this day. He was altogether a fun-loving, creative spirit who played piano, wrote music, and worked as a videographer.</p>
        <p>A large part of Scott&rsquo;s legacy was his time serving with his friend as National Spokespeople for the Great American NO BULL Challenge. Together, they were known as the &ldquo;No Bull Guys&rdquo;. They spent years traveling the country and speaking at events and assemblies about bullying. Through these early ventures, he earned many awards and accolades, including the Prudential Spirit of Community Award and the Megan Meier Foundation Memorial Scholarship.</p>
        <p>Scott was a loving son, brother, grandson, uncle, and friend. He never knew a stranger, loved to make people laugh, and was a friend to all.</p>
        <p>In his memory, we&rsquo;re partnering with the 4-H Foundation to reward others who serve their communities.</p>
        <h2>Also support</h2>
        <p><a :href="site.galaDonate" target="_blank" rel="noopener">Gala of Hope</a>, which helped Scott with rent during chemotherapy.</p>
      </div>
      <div class="lg:col-span-2">
        <iframe class="h-[540px] w-full rounded-2xl border border-ink/10" :src="site.gofundme + '/widget/large'" title="GoFundMe" loading="lazy" />
        <a :href="site.gofundme" target="_blank" rel="noopener" class="btn mt-4 w-full justify-center">Donate on GoFundMe</a>
      </div>
    </div>
  </main>
</template>
<script setup lang="ts">
import site from '~/data/site.json'
</script>

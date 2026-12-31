<template>
  <main>
    <PageIntro eyebrow="His story" title="A life full of laughter and purpose">
      <nav aria-label="Story sections" class="flex flex-wrap gap-2 text-sm">
        <a v-for="s in sections" :key="s.id" :href="'#' + s.id" class="rounded-full border border-dusk/20 bg-white px-4 py-2 font-medium hover:bg-dusk hover:text-white">{{ s.label }}</a>
      </nav>
    </PageIntro>
    <div class="wrap max-w-3xl space-y-20 py-16">
      <section id="early" class="scroll-mt-24">
        <h2 class="h-display text-3xl">Growing up</h2>
        <div class="prose prose-lg mt-4 max-w-none">
          <p>Scott Patrick &ldquo;Tater Tot&rdquo; Hannah was born October 1, 1994, in Rome, New York, the son of Tim and Tracie (O&rsquo;Dell) Hannah. He moved with his family to Ohio on his fifth birthday. The family spent about two years in Huber Heights before moving to South Charleston, where he grew up alongside his brothers Rob and Joey.</p>
          <p>At Southeastern High School he played in the Marching Band, sang in choir, took part in musicals, joined FCCLA, and ran track and cross country. His school 5K record stands to this day. He graduated in 2013, and earned his college degree in 2017.</p>
        </div>
      </section>
      <section id="no-bull" class="scroll-mt-24">
        <h2 class="h-display text-3xl">The NO BULL Guys</h2>
        <div class="prose prose-lg mt-4 max-w-none">
          <h3>A message that began close to home</h3>
          <p>In 2012, Scott was 17 and his friend Tyler Gregory was 18. The loss of 14-year-old Jamey Rodemeyer, who had experienced bullying, helped prompt them to act. They wanted teens facing bullying to know they were not alone, their lives mattered, and they deserved kindness and respect.</p>
          <p>Their first major project was a video, &ldquo;Don&rsquo;t Lose Hope, Stand Up to Bullying!&rdquo; Made as a local youth project, it placed among the top 15 in the Great American NO BULL Challenge and helped Scott and Tyler become national spokespeople for the campaign.</p>
          <h3>Taking the message further</h3>
          <p>Scott and Tyler brought their message to schools and youth leadership groups, including 4-H and FCCLA. They also participated in the Federal Partners in Bullying Prevention Summit in Washington, D.C. Their work earned recognition including the Prudential Spirit of Community Award, the Megan Meier Foundation Memorial Scholarship, and Shining Star Awards.</p>
          <p>They spent years traveling and speaking at schools and events, and appeared on NBC&rsquo;s <em>TODAY</em> show. Scott&rsquo;s aim was to help young people stand up against bullying and support one another.</p>
        </div>
        <div class="mt-6 aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
          <iframe class="h-full w-full" src="https://www.youtube-nocookie.com/embed/nVRTgBfVP5o" title="Don't Lose Hope, Stand Up To Bullying" loading="lazy" allowfullscreen />
        </div>
        <h3 class="mt-8 font-semibold">In the news</h3>
        <ul class="mt-3 space-y-2 text-[15px]">
          <li v-for="n in press" :key="n.url"><a :href="n.url" target="_blank" rel="noopener" class="text-dusk underline decoration-ember/50 underline-offset-2 hover:text-ember">{{ n.title }}</a> <span class="text-ink/50">&middot; {{ n.source }}</span></li>
        </ul>
      </section>
      <section id="creative" class="scroll-mt-24">
        <h2 class="h-display text-3xl">Music, laughs and a camera</h2>
        <div class="prose prose-lg mt-4 max-w-none">
          <p>Scott played piano, wrote music, and worked as a videographer. Rarely would you find him without his camera up, capturing life&rsquo;s moments and making people laugh.</p>
        </div>
        <NuxtLink to="/videos" class="btn mt-5">Watch his videos</NuxtLink>
      </section>
      <section id="cancer" class="scroll-mt-24">
        <h2 class="h-display text-3xl">His cancer journey, in his words</h2>
        <div class="mt-5 aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
          <iframe class="h-full w-full" src="https://player.vimeo.com/video/730360977?h=a7208cefe4" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Scott on his cancer journey" />
        </div>
        <div class="prose prose-lg mt-6 max-w-none">
          <p>When I found out I had cancer, I was honestly very shocked. It put me in a very dark mental place&hellip; So I didn&rsquo;t know how to talk about it with anybody. It was just a very hard mental place for me to be in.</p>
          <p>My chemo treatments were intense. I would go in Monday through Friday, six hours a day&hellip; The Gala of Hope Foundation was able to help me pay for two months of my rent, and that just took a weight off of my shoulder.</p>
          <p>Today I&rsquo;m cancer free, I&rsquo;m doing great, my energy&rsquo;s back&hellip; This whole journey has made me such a stronger person. I have a new outlook on life and I appreciate it a lot more. Thank you so much to all the donors&hellip; I want to encourage everybody to donate something to this foundation so that it can help other people who are going through really tough cancer journeys as well.</p>
        </div>
        <a :href="site.galaDonate" target="_blank" rel="noopener" class="btn-ghost mt-2">Donate to Gala of Hope</a>
      </section>
      <section id="family" class="scroll-mt-24">
        <h2 class="h-display text-3xl">Family and friends</h2>
        <div class="prose prose-lg mt-4 max-w-none">
          <p>Scott was a loving son, brother, grandson, uncle and friend. He adored his dog Harper, his brothers Rob and Joey, and his nephews Bradley and Nolan. He loved music festivals, travel, bonfires with friends, and above all quality time with the people he loved.</p>
        </div>
      </section>
    </div>
  </main>
</template>
<script setup lang="ts">
import news from '~/data/news.json'
import site from '~/data/site.json'
useSeoMeta({
  title: 'His Story | Scott P. Hannah',
  description: 'Learn about Scott Hannah, his life, family, work, and cancer journey.',
})
const press = news.filter(n => n.source !== 'IMDb')
const sections = [
  { id: 'early', label: 'Growing up' }, { id: 'no-bull', label: 'NO BULL' }, { id: 'creative', label: 'Creative' },
  { id: 'cancer', label: 'Cancer journey' }, { id: 'family', label: 'Family' }
]
</script>

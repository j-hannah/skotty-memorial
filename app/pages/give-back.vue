<template>
  <main>
    <PageIntro
      eyebrow="Give back"
      title="Carry Scott&rsquo;s kindness forward"
      description="Scott spoke up against bullying and knew firsthand how support can help families facing cancer. Consider giving to one of these causes in his memory."
    />
    <section class="wrap py-14">
      <h2 class="h-display text-3xl">Ways to make a difference</h2>
      <div class="mt-7 grid gap-5 md:grid-cols-2">
        <section class="flex flex-col rounded-2xl border border-ink/10 bg-white p-6">
          <h3 class="h-display text-2xl">Gala of Hope</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">The Gala of Hope helped Scott with rent during chemotherapy. Supporting the foundation can help other people and families facing cancer.</p>
          <a :href="site.galaDonate" target="_blank" rel="noopener" class="btn mt-5 self-start">Donate to Gala of Hope</a>
        </section>

        <section class="flex flex-col rounded-2xl border border-ink/10 bg-white p-6">
          <h3 class="h-display text-2xl">Kettering Health</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">Scott received cancer treatment at Soin Medical Center. Support the Kettering Health Foundation, which helps patients and families and supports cancer care in the community.</p>
          <a :href="site.ketteringHealthFoundationDonate" target="_blank" rel="noopener" class="btn mt-5 self-start">Give to Kettering Health</a>
        </section>

        <section class="flex flex-col rounded-2xl border border-ink/10 bg-white p-6">
          <h3 class="h-display text-2xl">Anti-bullying campaigns</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">Carry forward Scott&rsquo;s anti-bullying work through the Megan Meier Foundation, which provides education and support to end bullying, cyberbullying, and suicide. Scott received the foundation&rsquo;s Memorial Scholarship.</p>
          <a :href="site.meganMeierFoundationDonate" target="_blank" rel="noopener" class="btn mt-5 self-start">Support Megan Meier Foundation</a>
        </section>

        <section class="flex flex-col rounded-2xl border border-ink/10 bg-sand p-6">
          <h3 class="h-display text-2xl">Scott Hannah Memorial Scholarship</h3>
          <p class="mt-3 flex-1 leading-relaxed text-ink/75">The scholarship, in partnership with the Ohio 4-H Foundation, rewards people who serve their communities.</p>
          <div class="mt-5 flex flex-wrap items-center gap-3">
            <a :href="site.ohio4hFoundation" target="_blank" rel="noopener" class="btn-ghost">Visit Ohio 4-H Foundation</a>
            <a :href="`mailto:${site.ohio4hFoundationEmail}?subject=Scott%20Hannah%20Memorial%20Scholarship`" class="text-sm font-semibold text-dusk underline decoration-ember/50 underline-offset-4">Ask about the scholarship</a>
          </div>
        </section>
      </div>
    </section>
  </main>
</template>
<script setup lang="ts">
import site from '~/data/site.json'
useSeoMeta({
  title: 'Give Back | Scott P. Hannah',
  description: 'Honor Scott Hannah by supporting causes close to his heart.',
})
</script>

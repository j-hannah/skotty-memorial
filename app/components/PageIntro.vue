<template>
  <section class="bg-sand py-14 sm:py-16">
    <div class="wrap">
      <p class="eyebrow">{{ eyebrow }}</p>
      <h1 class="h-display mt-2 text-4xl sm:text-5xl">{{ title }}</h1>
      <p v-if="description" class="mt-5 max-w-3xl text-lg leading-relaxed text-ink/75">{{ description }}</p>
      <div v-if="$slots.default" class="mt-8">
        <slot />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description?: string
}>()
</script>

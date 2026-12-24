<template>
  <span class="relative mt-2 block w-full min-w-0 overflow-hidden rounded-lg focus-within:ring-2 focus-within:ring-ember">
    <input
      v-model="value"
      type="date"
      class="date-input relative block w-full min-w-0 max-w-full appearance-none rounded-lg border border-ink/20 bg-paper px-3 py-2.5 pr-11 text-base focus-visible:outline-none sm:text-sm"
    />
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" class="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-ink/60">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3 10h18" />
    </svg>
  </span>
</template>

<script setup lang="ts">
const value = defineModel<string>({ required: true })
</script>

<style scoped>
.date-input::-webkit-calendar-picker-indicator {
  position: absolute;
  inset: 0 0 0 auto;
  width: 2.75rem;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.date-input::-webkit-date-and-time-value {
  min-width: 0;
  text-align: left;
}
</style>

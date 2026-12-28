<template>
  <main class="wrap py-20">
    <p>Taking you to Scott&rsquo;s graveside page. <NuxtLink to="/graveside" class="underline">Continue to the page</NuxtLink>.</p>
  </main>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: () => navigateTo('/graveside?from=qr', { redirectCode: 302, replace: true }),
})
</script>

<template>
  <div class="min-h-screen">
    <SiteHeader />
    <NuxtPage :transition="{ name: 'fade', mode: 'out-in' }" />
    <SiteFooter />
    <BackToTopButton />
  </div>
</template>
<style>
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none items-center justify-center border-0 bg-black/85 p-3 open:flex sm:p-6" aria-modal="true" aria-labelledby="video-dialog-title" @cancel.prevent="$emit('close')" @click.self="$emit('close')">
      <template v-if="video">
      <div class="relative w-full max-w-3xl rounded-2xl bg-paper p-4 shadow-2xl sm:p-6">
        <button autofocus class="absolute right-4 top-3 text-3xl leading-none text-ink/60 hover:text-ink" aria-label="Close" @click="$emit('close')">&times;</button>
        <h3 id="video-dialog-title" class="h-display pr-8 text-xl">{{ video.title }}</h3>
        <div class="mt-4 flex items-center gap-2">
          <button :disabled="!hasPrev" class="px-2 text-3xl disabled:opacity-20" aria-label="Previous" @click="$emit('prev')">&lsaquo;</button>
          <div class="min-w-0 flex-1">
            <iframe v-if="video.source === 'youtube'" :key="video.id" class="aspect-video w-full rounded-lg" :src="video.video" :title="video.title" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen />
            <video v-else :key="video.id" class="mx-auto max-h-[68vh] rounded-lg bg-black" controls autoplay playsinline :src="video.video" :poster="video.thumbnail" />
          </div>
          <button :disabled="!hasNext" class="px-2 text-3xl disabled:opacity-20" aria-label="Next" @click="$emit('next')">&rsaquo;</button>
        </div>
        <p v-if="video.description" class="mt-4 text-sm leading-relaxed text-ink/70">{{ video.description }}</p>
      </div>
      </template>
    </dialog>
  </Teleport>
</template>
<script setup lang="ts">
const props = defineProps<{ video: any; hasPrev: boolean; hasNext: boolean }>()
const emit = defineEmits(['close', 'prev', 'next'])
const dialog = ref<HTMLDialogElement | null>(null)
useModalDialog(computed(() => !!props.video), dialog)
onMounted(() => {
  const k = (e: KeyboardEvent) => {
    if (!props.video) return
    if (e.key === 'Escape') {
      e.preventDefault()
      emit('close')
    }
    if (e.key === 'ArrowLeft' && props.hasPrev) emit('prev')
    if (e.key === 'ArrowRight' && props.hasNext) emit('next')
  }
  window.addEventListener('keydown', k)
  onBeforeUnmount(() => window.removeEventListener('keydown', k))
})
</script>

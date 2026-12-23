import type { Ref } from 'vue'

export function useModalDialog(isOpen: Ref<boolean>, dialog: Ref<HTMLDialogElement | null>) {
  watch(isOpen, (open) => {
    const element = dialog.value
    if (!element) return
    if (open && !element.open) element.showModal()
    else if (!open && element.open) element.close()
  }, { flush: 'post' })

  onBeforeUnmount(() => {
    if (dialog.value?.open) dialog.value.close()
  })
}

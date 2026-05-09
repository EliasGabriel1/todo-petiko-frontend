import { ref } from 'vue'

type ToastItem = { id: number; message: string; type?: 'success'|'error' }

const toasts = ref<ToastItem[]>([])
let idCounter = 1

export function showToast(message: string, type: 'success'|'error' = 'success', timeout = 4000) {
  const id = idCounter++
  toasts.value.push({ id, message, type })
  setTimeout(() => {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx !== -1) toasts.value.splice(idx, 1)
  }, timeout)
}

export function clearToasts() { toasts.value.splice(0, toasts.value.length) }

export default toasts

import { ref } from 'vue'

type ConfirmState = { message: string; resolve: (value: boolean) => void } | null

const currentConfirm = ref<ConfirmState>(null)

export function showConfirm(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    currentConfirm.value = { message, resolve }
  })
}

export function clearConfirm() {
  currentConfirm.value = null
}

export default currentConfirm

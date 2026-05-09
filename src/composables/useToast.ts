import { getCurrentInstance } from 'vue'

import { showToast, clearToasts } from '../stores/toastStore'

export function useToast() {
  return { show: showToast, clear: clearToasts }
}

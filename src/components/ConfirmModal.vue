<script setup lang="ts">
import currentConfirm, { clearConfirm } from '../stores/confirmStore'

const handle = (ok: boolean) => {
  if (!currentConfirm.value) return
  currentConfirm.value.resolve(ok)
  clearConfirm()
}
</script>

<template>
  <div v-if="currentConfirm" class="confirm-overlay">
    <div class="confirm-modal">
      <p class="confirm-message">{{ currentConfirm.message }}</p>
      <div class="confirm-actions">
        <button class="btn btn-secondary btn-border" @click="handle(false)">Cancelar</button>
        <button class="btn btn-danger btn-border" @click="handle(true)">Confirmar</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.confirm-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.35); display:flex; align-items:center; justify-content:center; z-index:1300 }
.confirm-modal { background:white; padding:20px; border-radius:10px; width:90%; max-width:420px; box-shadow:0 12px 32px rgba(0,0,0,0.18) }
.confirm-message { margin:0 0 16px 0; font-size:16px; color:#333 }
.confirm-actions { display:flex; gap:12px; justify-content:flex-end }
.btn-danger { background:#dc3545; color:white; border:none; padding:8px 12px; border-radius:6px }
.btn-secondary { background:#edf2f7; color:#333; border:none; padding:8px 12px; border-radius:6px }
</style>

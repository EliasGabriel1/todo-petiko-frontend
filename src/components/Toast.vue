<script setup lang="ts">
import toasts from '../stores/toastStore'
</script>

<template>
  <div class="toasts-container">
    <div v-for="t in toasts" :key="t.id" :class="['toast', t.type]">
      {{ t.message }}
    </div>
  </div>
</template>

<style scoped>
.toasts-container { position: fixed; right: 20px; top: 20px; display:flex; flex-direction:column; gap:8px; z-index:1200 }
.toast { padding:10px 14px; border-radius:8px; color:white; box-shadow:0 6px 18px rgba(0,0,0,0.12); max-width:320px }
.toast.success { background: #2f855a }
.toast.error { background: #c53030 }
</style>

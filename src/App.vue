<script setup lang="ts">
import { useAuth } from './composables/useAuth'

const { checkAuth } = useAuth()

checkAuth()
</script>

<template>
  <router-view />
  <Toast />
  <ConfirmModal />
</template>

<script lang="ts">
import Toast from './components/Toast.vue'
import ConfirmModal from './components/ConfirmModal.vue'
export default { components: { Toast, ConfirmModal } }
</script>
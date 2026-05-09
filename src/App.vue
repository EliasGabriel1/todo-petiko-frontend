<script setup lang="ts">
import { useAuth } from './composables/useAuth'

const { checkAuth } = useAuth()

checkAuth()
</script>

<template>
  <router-view />
  <Toast />
  <ConfirmModal />
  <Footer />
</template>

<script lang="ts">
import Toast from './components/Toast.vue'
import ConfirmModal from './components/ConfirmModal.vue'
import Footer from './components/footer.vue';
export default { components: { Toast, ConfirmModal, Footer } }
</script>
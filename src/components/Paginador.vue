<script setup lang="ts">
const props = defineProps<{ totalPages: number; currentPage: number }>()
const emit = defineEmits<{
  change: (page: number) => void
}>()

const goToPage = (page: number) => emit('change', page)
</script>

<template>
  <div v-if="props.totalPages > 1" class="pagination">
    <button
      v-for="page in props.totalPages"
      :key="page"
      :class="{ active: page === props.currentPage }"
      @click="goToPage(page)"
      class="page-btn"
    >
      {{ page }}
    </button>
  </div>
</template>

<style scoped>
.pagination { display:flex; justify-content:center; gap:10px; margin-top:30px }
.page-btn { padding:8px 12px; border:1px solid #ddd; background:white; border-radius:6px; cursor:pointer; font-weight:600; color:#666 }
.page-btn:hover { border-color: var(--color-primary); color: var(--color-primary) }
.page-btn.active { background: var(--color-primary); color: white; border-color: var(--color-primary) }
</style>

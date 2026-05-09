<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import Paginador from '../components/Paginador.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import { useToast } from '../composables/useToast'
import { useRouter } from 'vue-router'
import { useTodoStore } from '../stores/todoStore'
import type { TodoType } from '../types/todo'
import { useAuth } from '../composables/useAuth'
import Nav from '../components/Nav.vue'

const router = useRouter()
const { todoTypes, todoTypesMeta,isPostingTodo, fetchTodoTypes, addTodoType, updateTodoType, deleteTodoType, isLoadingTodoTypes, isPostingTodoType, isUpdatingTodoType, isDeletingTodoType } = useTodoStore()
import { showConfirm } from '../stores/confirmStore'
const toast = useToast()
const { user, logout } = useAuth()

const isAdmin = computed(() => (user && user.value && (user.value.role === 'admin' || user.value.is_admin === true|| user.value.is_admin === 1)))


const showForm = ref(false)
const editingTypeId = ref<string | null>(null)
const formData = ref<Omit<TodoType, 'id'> & { id?: string }>({ name: '' })
const currentPage = ref(1)
const itemsPerPage = ref(15)

onMounted(async () => {
  await fetchTodoTypes(currentPage.value, itemsPerPage.value)
})

watch(currentPage, async (p) => {
  await fetchTodoTypes(p, itemsPerPage.value)
})

const handleLogout = () => {
  logout()
  router.push('/login')
}

const openForm = (type?: TodoType) => {
  if (type) {
    editingTypeId.value = type.id
    formData.value = { ...type }
  } else {
    editingTypeId.value = null
    formData.value = { name: '' }
  }
  showForm.value = true
}

const handleSaveType = () => {
  if (!formData.value.name.trim()) {
    toast.show('Por favor, preencha o nome do tipo', 'error')
    return
  }

  const payload = { name: formData.value.name, color: formData.value.color }
  showForm.value = false
  formData.value = { name: '' }

  ;(async () => {
    if (editingTypeId.value) {
      const res = await updateTodoType(editingTypeId.value, { name: payload.name, color: payload.color })
      if (!res.success) toast.show('Erro ao atualizar tipo: ' + (res.message || ''), 'error')
      else {
        toast.show('Tipo atualizado', 'success')
        await fetchTodoTypes(currentPage.value, itemsPerPage.value)
      }
    } else {
      const res = await addTodoType({ name: payload.name, color: payload.color || '#667eea' })
      if (!res.success) toast.show('Erro ao criar tipo: ' + (res.message || ''), 'error')
      else {
        toast.show('Tipo criado', 'success')
        await fetchTodoTypes(1, itemsPerPage.value)
      }
    }
  })()
}

const handleDeleteType = async (id: string) => {
  const ok = await showConfirm('Tem certeza que deseja deletar este tipo de tarefa?')
  if (!ok) return
  const res = await deleteTodoType(id)
  if (!res.success) toast.show('Erro ao deletar tipo: ' + (res.message || ''), 'error')
  else {
    toast.show('Tipo deletado', 'success')
    await fetchTodoTypes(currentPage.value, itemsPerPage.value)
  }
}

const handleCloseForm = () => {
  showForm.value = false
  formData.value = { name: '' }
  editingTypeId.value = null
}
</script>

<template>
  <Nav :user-email="user?.email" :page="'todoTypes'" @logout="handleLogout" />
  <div class="container">

    <main class="main-content">
      <div class="page-header">
        <h2>Gerenciar Tipos de Tarefas</h2>
        <button @click="openForm()" class="btn btn-primary btn-border"  :disabled="isPostingTodo || !isAdmin" :class="{ 'btn-disabled': !isAdmin }">+ Novo Tipo</button>
      </div>

      <div v-if="isLoadingTodoTypes" style="text-align:center;margin:20px 0"><LoadingSpinner /></div>

      <div v-if="!isLoadingTodoTypes && todoTypes.length === 0" class="empty-state">
        <p>Nenhum tipo de tarefa criado ainda</p>
        <button @click="openForm()" class="btn btn-primary btn-border"   :disabled="isPostingTodo || !isAdmin" :class="{ 'btn-disabled': !isAdmin }">Criar primeiro tipo</button>
      </div>

      <div v-if="!isLoadingTodoTypes && todoTypes.length > 0" class="types-grid">
        <div v-for="type in todoTypes" :key="type.id" class="type-card">
          <div class="type-header" :style="{ backgroundColor: type.color }"></div>
          <div class="type-content">
            <h3>{{ type.name }}</h3>
            <div class="type-actions">
              <button @click="openForm(type)" class="btn btn-small btn-edit btn-border">Editar</button>
              <button @click="handleDeleteType(type.id)" class="btn btn-small btn-delete btn-border">Deletar</button>
            </div>
          </div>
        </div>
      </div>

      <Paginador :total-pages="todoTypesMeta.last_page" :current-page="currentPage" @change="page => currentPage = page" />

      <div v-if="showForm" class="modal-overlay" @click.self="handleCloseForm">
        <div class="modal">
          <div class="modal-header">
            <h3>{{ editingTypeId ? 'Editar Tipo' : 'Novo Tipo de Tarefa' }}</h3>
            <button @click="handleCloseForm" class="close-btn">×</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label for="name">Nome do Tipo</label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                placeholder="Ex: Trabalho, Pessoal, Compras..."
              />
            </div>
          </div>
          <div class="modal-footer">
            <button @click="handleCloseForm" class="btn btn-secondary btn-border">Cancelar</button>
            <button @click="handleSaveType" :disabled="isPostingTodoType || isUpdatingTodoType" class="btn btn-primary btn-border">
              <span v-if="isPostingTodoType || isUpdatingTodoType" style="display:inline-flex;align-items:center;gap:8px"><LoadingSpinner /> <span>Salvando...</span></span>
              <span v-else>Salvar</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

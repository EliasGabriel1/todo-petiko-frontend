<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTodoStore } from '../stores/todoStore'
import type { Todo } from '../types/todo'
import { useAuth } from '../composables/useAuth'
import TodoForm from '../components/TodoForm.vue'
import Nav from '../components/Nav.vue'
import Paginador from '../components/Paginador.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import { useToast } from '../composables/useToast'

const router = useRouter()
const { todos, todoTypes, todosMeta, isLoadingTodos, isPostingTodo, isUpdatingTodo, isDeletingTodo, fetchTodoTypes, fetchTodosByType, addTodo, updateTodo, deleteTodo, toggleTodo, searchTodos } = useTodoStore()
const toast = useToast()
const { user, logout } = useAuth()
const isAdmin = computed(() => (user && user.value && (user.value.role === 'admin' || user.value.is_admin === true|| user.value.is_admin === 1)))

const searchQuery = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(5)
const selectedTypeId = ref<string | null>(null)
const showForm = ref(false)
const editingTodo = ref<Todo | null>(null)

const handleLogout = () => {
  logout()
  router.push('/login')
}

const filteredTodos = computed(() => todos.value)
const paginatedTodos = computed(() => filteredTodos.value)

const totalPages = computed(() => {
  if (todosMeta && todosMeta.value && todosMeta.value.per_page) {
    return Math.ceil((todosMeta.value.total || 0) / todosMeta.value.per_page)
  }
  return Math.ceil(filteredTodos.value.length / itemsPerPage.value)
})

const getTodoTypeName = (typeId: string) => {
  return todoTypes.value.find(t => t.id === typeId)?.name || 'Sem categoria'
}

const getTodoTypeColor = (typeId: string) => {
  return todoTypes.value.find(t => t.id === typeId)?.color || '#667eea'
}

const openForm = (todo?: Todo) => {
  if (todo) {
    editingTodo.value = { ...todo }
    showForm.value = true
  } else {
    editingTodo.value = {} as Todo
    showForm.value = true
  }
}

const handleSaveTodo = async (todoData: Todo) => {
  if (!selectedTypeId.value && !todoData.typeId) {
    toast.show('Selecione um tipo antes de criar/editar a tarefa', 'error')
    return
  }

  console.log('handleSaveTodo', { todoData, editingTodo: editingTodo.value })
  if (editingTodo.value && Object.keys(editingTodo.value).length > 0) {
    const res = await updateTodo(editingTodo.value.id, todoData)
    if (!res.success) toast.show('Erro ao atualizar tarefa: ' + (res.message || ''), 'error')
    else {
      toast.show('Tarefa atualizada', 'success')
      await fetchTodosByType(editingTodo.value.typeId || (todoData.typeId as string), currentPage.value, itemsPerPage.value)
    }
  } else {
    const typeId = todoData.typeId || selectedTypeId.value
    const res = await addTodo({ ...todoData, typeId })
    if (!res.success) toast.show('Erro ao criar tarefa: ' + (res.message || ''), 'error')
    else {
      toast.show('Tarefa criada', 'success')
      await fetchTodosByType(typeId as string, 1, itemsPerPage.value)
    }
  }

  showForm.value = false
  currentPage.value = 1
}

import { showConfirm } from '../stores/confirmStore'

const handleDeleteTodo = async (id: string) => {
  const ok = await showConfirm('Tem certeza que deseja deletar esta tarefa?')
  if (!ok) return
  const res = await deleteTodo(id)
  if (!res.success) {
    toast.show('Erro ao deletar tarefa: ' + (res.message || ''), 'error')
    return
  }
  if (paginatedTodos.value.length === 0 && currentPage.value > 1) {
    currentPage.value--
  }
  if (selectedTypeId.value) await fetchTodosByType(selectedTypeId.value, currentPage.value, itemsPerPage.value)
}

const handleToggleTodo = async (id: string) => {
  const res = await toggleTodo(id)
  if (!res.success) toast.show('Erro ao atualizar status: ' + (res.message || ''), 'error')
}

const handleSearch = async () => {
  currentPage.value = 1
  if (!selectedTypeId.value) {
    toast.show('Selecione um tipo para buscar tarefas', 'error')
    return
  }
  await fetchTodosByType(selectedTypeId.value, 1, itemsPerPage.value, { search: searchQuery.value })
}

const handleCloseForm = () => {
  showForm.value = false
  editingTodo.value = null
}

const goToPage = (page: number) => {
  currentPage.value = page
  if (selectedTypeId.value) {
    fetchTodosByType(selectedTypeId.value, page, itemsPerPage.value)
  }
}

onMounted(async () => {
  await fetchTodoTypes(1, 15)
  if (todoTypes.value.length > 0) {
    selectedTypeId.value = todoTypes.value[0].id || null
    if (selectedTypeId.value) await fetchTodosByType(selectedTypeId.value, currentPage.value, itemsPerPage.value)
  }
})

watch(todoTypes, (val) => {
  if (!selectedTypeId.value && val.length > 0) {
    selectedTypeId.value = val[0].id || null
  }
})
</script>

<template>
  <Nav :user-email="user?.email" :page="'todos'" @logout="handleLogout" />
  <div class="container">

    <main class="main-content">
      <div class="card">
        <div class="page-header">
          <h2>Minhas Tarefas</h2>
          <button @click="openForm()" class="btn btn-primary btn-border" :disabled="isPostingTodo || !isAdmin"  
          :class="{ 'btn-disabled': !isAdmin }">
            <span v-if="isPostingTodo" style="display:inline-flex;align-items:center;gap:8px">
              <LoadingSpinner /> Criando...</span><span v-else>+ Nova Tarefa</span>
            </button>
        </div>

        <div class="search-bar">
          <div style="display:flex;gap:12px;align-items:center">
            <select v-model="selectedTypeId" @change="() => { if (selectedTypeId) fetchTodosByType(selectedTypeId, 1, itemsPerPage) }">
              <option value="">Todos os tipos</option>
              <option v-for="t in todoTypes" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>

            <input
              v-model="searchQuery"
              type="text"
              placeholder="🔍 Buscar tarefas por título ou descrição..."
              @input="handleSearch"
            />
          </div>
        </div>
      </div>

      <div v-if="isLoadingTodos" style="text-align:center;margin:16px 0"><LoadingSpinner /></div>

      <div v-if="!isLoadingTodos && filteredTodos.length === 0" class="empty-state">
        <p v-if="searchQuery">Nenhuma tarefa encontrada para "{{ searchQuery }}"</p>
        <p v-else>Nenhuma tarefa criada ainda. Comece a adicionar!</p>
        <button @click="openForm()" class="btn btn-primary btn-border"
        :class="{ 'btn-disabled': !isAdmin }"
          :disabled="isPostingTodo || !isAdmin"
          >Criar primeira tarefa</button>
      </div>

      <div v-else class="todos-container">
        <div v-for="todo in paginatedTodos" :key="todo.id" class="todo-item" :class="{ completed: todo.completed }">
          <div class="todo-checkbox">
            <input
              type="checkbox"
              :checked="todo.completed"
              @change="handleToggleTodo(todo.id)"
            />
          </div>

          <div class="todo-content">
            <div class="todo-header">
              <h3>{{ todo.title }}</h3>
              <span class="todo-type" :style="{ backgroundColor: getTodoTypeColor(todo.typeId) }">
                {{ getTodoTypeName(todo.typeId) }}
              </span>
            </div>
            <p class="todo-description">{{ todo.description }}</p>
            <div class="todo-meta">
              <span class="todo-date">📅 {{ new Date(todo.createdAt).toLocaleDateString('pt-BR') }}</span>
            </div>
          </div>

          <div class="todo-actions">
            <button @click="openForm(todo)" class="btn btn-small btn-edit btn-border" :disabled="isUpdatingTodo">✏️ Editar</button>
            <button @click="handleDeleteTodo(todo.id)" class="btn btn-small btn-delete btn-border" :disabled="isDeletingTodo">🗑️ Deletar</button>
          </div>
        </div>
      </div>

      <Paginador :total-pages="totalPages" :current-page="currentPage" @change="goToPage" />

      <TodoForm
        v-if="showForm"
        :todo="editingTodo"
        :todo-types="todoTypes"
        @save="handleSaveTodo"
        @close="handleCloseForm"
      />
    </main>
  </div>
</template>
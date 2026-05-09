import { ref, computed } from 'vue'
import type { Todo, TodoType, TodoInput, TodoTypeInput } from '../types/todo'
import {
  fetchTodoTypesApi,
  fetchTodosByTypeApi,
  createTodoTypeApi,
  updateTodoTypeApi,
  deleteTodoTypeApi,
  createTodoApi,
  updateTodoApi,
  deleteTodoApi,
  getCsv
} from '../services/todoService'

const todoTypes = ref<TodoType[]>([])
const todoTypesMeta = ref({ current_page: 1, last_page: 1, total: 0, per_page: 15, has_more_pages: false })

const todos = ref<Todo[]>([])
const todosMeta = ref({ current_page: 1, total: 0, per_page: 10 })
const isLoadingTodoTypes = ref(false)
const isLoadingTodos = ref(false)
const isPostingTodo = ref(false)
const isUpdatingTodo = ref(false)
const isDeletingTodo = ref(false)
const isPostingTodoType = ref(false)
const isUpdatingTodoType = ref(false)
const isDeletingTodoType = ref(false)

export function useTodoStore() {
  const fetchTodoTypes = async (page = 1, per_page = 15, search = '') => {
    isLoadingTodoTypes.value = true
    try {
      const res = await fetchTodoTypesApi(page, per_page, search)
      todoTypes.value = res.data
      todoTypesMeta.value = res.meta
      return true
    } catch (err) {
      console.error('Failed to fetch todo-types', err)
      return false
    } finally {
      isLoadingTodoTypes.value = false
    }
  }


  const fetchCsv = async () => {
    try {
      const res = await getCsv();
      return res
    } catch (err) {
      console.error('Failed to fetch todos for type', err)
      return;
    } finally {
      isLoadingTodos.value = false
    }
  1}

  const fetchTodosByType = async (typeId: string, page = 1, per_page = 10, filters: any = {}) => {
    isLoadingTodos.value = true
    try {
      const res = await fetchTodosByTypeApi(typeId, page, per_page, filters)
      todos.value = res.data
      todosMeta.value = res.meta
      return true
    } catch (err) {
      console.error('Failed to fetch todos for type', err)
      return false
    } finally {
      isLoadingTodos.value = false
    }
  }

  const addTodoType = async (type: TodoTypeInput) => {
    isPostingTodoType.value = true
    try {
      const t = await createTodoTypeApi(type)
      todoTypes.value.unshift({
        id: String(t.id), name: t.name, color: t.color || '#667eea', created_at: t.created_at, updated_at: t.updated_at, todos_count: t.todos_count ?? 0
      })
      return { success: true, data: t }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || err.message || 'Failed to create todo type' }
    } finally { isPostingTodoType.value = false }
  }

  const updateTodoType = async (id: string, updates: Partial<TodoType>) => {
    isUpdatingTodoType.value = true
    try {
      const t = await updateTodoTypeApi(id, updates)
      const index = todoTypes.value.findIndex(x => x.id === String(t.id))
      if (index !== -1) todoTypes.value[index] = { ...todoTypes.value[index], name: t.name }
      return { success: true, data: t }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || err.message || 'Failed to update todo type' }
    } finally { isUpdatingTodoType.value = false }
  }

  const deleteTodoType = async (id: string) => {
    isDeletingTodoType.value = true
    try {
      const res = await deleteTodoTypeApi(id)
      if (res.status === 204 || res.status === 200) {
        todoTypes.value = todoTypes.value.filter(t => t.id !== id)
        return { success: true }
      }
      return { success: false, message: 'Unexpected response when deleting todo type' }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || err.message || 'Failed to delete todo type' }
    } finally { isDeletingTodoType.value = false }
  }

  const addTodo = async (todo: TodoInput) => {
    isPostingTodo.value = true
    try {
      const t = await createTodoApi(todo)
      console.log('Created todo', t)
      todos.value.unshift({ id: String(t.id), title: t.title, description: t.description, completed: !!t.is_completed, typeId: String(t.todo_type_id ?? t.type_id ?? todo.typeId), createdAt: t.created_at, due_date: t.due_date })

      return { success: true, data: t }

    } catch (err: any) {

      return { success: false, message: err?.response?.data?.message || err.message || 'Failed to create todo' }
    } finally { isPostingTodo.value = false }
  }

  const updateTodo = async (id: string, updates: Partial<Todo>) => {
    isUpdatingTodo.value = true
    try {
      const existing = todos.value.find(t => t.id === id)
      if (!existing) return { success: false, message: 'Todo not found locally' }

      const typeId = existing.typeId
      const t = await updateTodoApi(id, typeId, updates)
      const idx = todos.value.findIndex(x => x.id === String(t.id))

      if (idx !== -1) todos.value[idx] = { ...todos.value[idx], title: t.title, description: t.description, completed: !!t.is_completed, due_date: t.due_date }
      return { success: true, data: t }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || err.message || 'Failed to update todo' }
    } finally { isUpdatingTodo.value = false }
  }

  const deleteTodo = async (id: string) => {
    isDeletingTodo.value = true
    try {
      const existing = todos.value.find(t => t.id === id)
      if (!existing) return { success: false, message: 'Todo not found locally' }
      const typeId = existing.typeId
      const res = await deleteTodoApi(id, typeId)
      if (res.status === 204 || res.status === 200) {
        todos.value = todos.value.filter(t => t.id !== id)
        return { success: true }
      }
      return { success: false, message: 'Unexpected response when deleting todo' }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || err.message || 'Failed to delete todo' }
    } finally { isDeletingTodo.value = false }
  }

  const toggleTodo = async (id: string) => {
    const existing = todos.value.find(t => t.id === id)
    if (!existing) return { success: false, message: 'Todo not found locally' }
    const newCompleted = !existing.completed
    const res = await updateTodo(id, { completed: newCompleted })
    if (!res.success) return { success: false, message: res.message }
    return { success: true }
  }

  const searchTodos = async (query: string, typeId?: string, page = 1, per_page = 10) => {
    if (!query) return { success: true, data: todos.value }
    if (!typeId) return { success: false, message: 'typeId required for server-side search' }
    const ok = await fetchTodosByType(typeId, page, per_page, { search: query })
    if (ok) return { success: true, data: todos.value }
    return { success: false, message: 'Failed to search todos' }
  }

  return {
    todoTypes: computed(() => todoTypes.value),
    todoTypesMeta: computed(() => todoTypesMeta.value),
    todos: computed(() => todos.value),
    todosMeta: computed(() => todosMeta.value),
    isLoadingTodoTypes: computed(() => isLoadingTodoTypes.value),
    isLoadingTodos: computed(() => isLoadingTodos.value),
    isPostingTodo: computed(() => isPostingTodo.value),
    isUpdatingTodo: computed(() => isUpdatingTodo.value),
    isDeletingTodo: computed(() => isDeletingTodo.value),
    isPostingTodoType: computed(() => isPostingTodoType.value),
    isUpdatingTodoType: computed(() => isUpdatingTodoType.value),
    isDeletingTodoType: computed(() => isDeletingTodoType.value),
    fetchTodoTypes,
    fetchTodosByType,
    fetchCsv,
    addTodoType,
    updateTodoType,
    deleteTodoType,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    searchTodos
  }
}

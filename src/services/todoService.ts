import axios from 'axios'
import type { Todo, TodoType, TodoInput, TodoTypeInput } from '../types/todo'

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const defaultColors = ['#444444', '#6D6D6D', '#0097D7', '#D9AD00', '#0082A0', '#EB5F83', '#65B22E']
const assignColor = (index: number) => defaultColors[index % defaultColors.length]

export async function fetchTodoTypesApi(page = 1, per_page = 5, search = ''): Promise<{ data: TodoType[]; meta: any }> {
  const res = await axios.get(`${apiUrl}/api/todo-types`, { params: { page, per_page, search } })
  const raw = res.data || {}
  const items = Array.isArray(raw.data) ? raw.data : []
  const list: TodoType[] = items.map((t: any, i: number) => ({
    id: String(t.id),
    name: t.name,
    color: t.color || assignColor(i),
    created_at: t.created_at,
    updated_at: t.updated_at,
    todos_count: t.todos_count ?? 0
  }))
  const meta = {
    current_page: raw.current_page ?? 1,
    last_page: raw.last_page ?? 1,
    total: raw.total ?? 0,
    per_page: raw.per_page ?? per_page,
    has_more_pages: raw.has_more_pages ?? false
  }
  return { data: list, meta }
}


export async function fetchTodosByTypeApi(typeId: string, page = 1, per_page = 5, filters: any = {}): Promise<{ data: Todo[]; meta: any }> {
  const res = await axios.get(`${apiUrl}/api/todo-types/${typeId}`, { params: { page, per_page, ...filters } })
  const raw = res.data || {}
  const todosRaw = raw.todos && Array.isArray(raw.todos.data) ? raw.todos.data : []
  const list: Todo[] = todosRaw.map((t: any) => ({
    id: String(t.id),
    title: t.title,
    description: t.description,
    completed: !!t.is_completed,
    typeId: String(t.todo_type_id ?? t.type_id ?? typeId),
    createdAt: t.created_at,
    due_date: t.due_date
  }))
  const meta = {
    current_page: raw.todos?.current_page ?? 1,
    total: raw.todos?.total ?? 0,
    per_page: raw.todos?.per_page ?? per_page
  }
  return { data: list, meta }
}

export async function getCsv() {
  const res = await axios.get(`${apiUrl}/api/todos/export`, {
    responseType: 'blob'
  })
  
  return res;
}

export async function createTodoTypeApi(payload: TodoTypeInput) {
  const res = await axios.post(`${apiUrl}/api/todo-types`, { name: payload.name })
  return res.data
}

export async function updateTodoTypeApi(id: string, updates: Partial<TodoType>) {
  const res = await axios.put(`${apiUrl}/api/todo-types/${id}`, { name: updates.name })
  return res.data
}

export async function deleteTodoTypeApi(id: string) {
  const res = await axios.delete(`${apiUrl}/api/todo-types/${id}`)
  return res
}

export async function createTodoApi(todo: TodoInput) {
  const res = await axios.post(`${apiUrl}/api/todo-types/${todo.typeId}/todos`, {
    title: todo.title,
    description: todo.description,
    is_completed: !!todo.completed,
    due_date:
      todo.due_date
  })
  return res.data
}

export async function updateTodoApi(id: string, typeId: string, updates: Partial<Todo>) {
  const payload: any = {}
  if (updates.title !== undefined) payload.title = updates.title
  if (updates.description !== undefined) payload.description = updates.description
  if (updates.completed !== undefined) payload.is_completed = updates.completed
  if (updates.due_date !== undefined) { payload.due_date = updates.due_date
  }
  const res = await axios.put(`${apiUrl}/api/todo-types/${typeId}/todos/${id}`, payload)
  return res.data
}

export async function deleteTodoApi(id: string, typeId: string) {
  const res = await axios.delete(`${apiUrl}/api/todo-types/${typeId}/todos/${id}`)
  return res
}

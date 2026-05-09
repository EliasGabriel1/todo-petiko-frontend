export interface TodoType {
  id?: string
  name?: string
  color?: string
  created_at?: string
  updated_at?: string
  todos_count?: number
}

export interface Todo {
  id?: string
  title?: string
  description?: string
  completed?: boolean
  typeId?: string
  createdAt?: string | Date
  dueDate?: string | Date
}

export type TodoTypeInput = Omit<TodoType, 'id'>
export type TodoInput = Omit<Todo, 'id' | 'createdAt'>

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import flushPromises from 'flush-promises'
import { ref, defineComponent } from 'vue'
import { routerKey } from 'vue-router'

vi.mock('../stores/todoStore', () => {
  const todos = ref([])
  const tiposDeTodos = ref([])
  const metaTodos = ref({ current_page: 1, total: 0, per_page: 10 })
  const carregandoTodos = ref(false)
  const postandoTodo = ref(false)
  const atualizandoTodo = ref(false)
  const deletandoTodo = ref(false)

  const sucessoAssincronoPadrao = vi.fn(async () => ({ success: true }))

  return {
    useTodoStore: () => ({
      todos,
      todoTypes: tiposDeTodos,
      todosMeta: metaTodos,
      isLoadingTodos: carregandoTodos,
      isPostingTodo: postandoTodo,
      isUpdatingTodo: atualizandoTodo,
      isDeletingTodo: deletandoTodo,
      fetchTodoTypes: vi.fn(),
      fetchTodosByType: vi.fn(),
      addTodo: sucessoAssincronoPadrao,
      updateTodo: sucessoAssincronoPadrao,
      deleteTodo: sucessoAssincronoPadrao,
      toggleTodo: sucessoAssincronoPadrao,
      searchTodos: vi.fn()
    })
  }
})

vi.mock('../composables/useAuth', () => ({
  useAuth: () => ({
    user: ref({ email: 'admin@teste.com', role: 'admin' }),
    logout: vi.fn()
  })
}))
vi.mock('../composables/useToast', () => ({ useToast: () => ({ show: vi.fn() }) }))
vi.mock('../stores/confirmStore', () => ({ showConfirm: vi.fn(() => Promise.resolve(true)) }))

describe('TodoListView', () => {
  let wrapper: ReturnType<typeof mount>

  beforeEach(() => {
    vi.resetModules()
  })

  it('renderiza o spinner de carregamento quando os todos estão carregando', async () => {
    const { useTodoStore } = await import('../stores/todoStore')
    useTodoStore().isLoadingTodos.value = true

    const { default: TodoListView } = await import('./TodoListView.vue')
    wrapper = mount(TodoListView, {
      global: {
        provide: { [routerKey as any]: {} },
        stubs: {
          Nav: true,
          Paginador: true,
          LoadingSpinner: defineComponent({ template: '<div data-test="spinner" />' }),
          TodoForm: true
        }
      }
    })

    expect(wrapper.find('[data-test="spinner"]').exists()).toBe(true)
  })

  it('mostra estado vazio quando não há todos e não está carregando', async () => {
    const { useTodoStore } = await import('../stores/todoStore')
    useTodoStore().isLoadingTodos.value = false
    useTodoStore().todos.value = []
    useTodoStore().isPostingTodo.value = false

    const { default: TodoListView } = await import('./TodoListView.vue')
    wrapper = mount(TodoListView, {
      global: {
        provide: { [routerKey as any]: {} },
        stubs: { Nav: true, Paginador: true, LoadingSpinner: true, TodoForm: true }
      }
    })

    expect(wrapper.find('.empty-state').exists()).toBe(true)
    const btn = wrapper.find('.empty-state button')
    expect(btn.exists()).toBe(true)
    expect(btn.attributes('disabled')).toBeUndefined()
  })

  it('desabilita botão de criar enquanto está postando', async () => {
    const { useTodoStore } = await import('../stores/todoStore')
    useTodoStore().isLoadingTodos.value = false
    useTodoStore().todos.value = []
    useTodoStore().isPostingTodo.value = true

    const { default: TodoListView } = await import('./TodoListView.vue')
    wrapper = mount(TodoListView, {
      global: { provide: { [routerKey as any]: {} }, stubs: { Nav: true, Paginador: true, LoadingSpinner: true, TodoForm: true } }
    })

    const btn = wrapper.find('.empty-state button')
    expect(btn.exists()).toBe(true)
    expect(btn.attributes('disabled')).toBeDefined()
  })

  it('chama toggleTodo quando checkbox é alterado', async () => {
    const { useTodoStore } = await import('../stores/todoStore')
    const store = useTodoStore()
    store.isLoadingTodos.value = false
    store.todos.value = [{ id: 't1', title: 'T', description: '', completed: false, typeId: '1', createdAt: new Date().toISOString() }]

    const { default: TodoListView } = await import('./TodoListView.vue')
    wrapper = mount(TodoListView, {
      global: {
        provide: { [routerKey as any]: {} },
        stubs: { Nav: true, Paginador: true, LoadingSpinner: true, TodoForm: true }
      }
    })

    const checkbox = wrapper.find('input[type="checkbox"]')
    await checkbox.setChecked(true)
    await flushPromises()

    expect(store.toggleTodo).toHaveBeenCalledWith('t1')
  })
})

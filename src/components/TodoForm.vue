<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Todo, TodoType } from '../types/todo'
import { useTodoStore } from '../stores/todoStore'
import { useToast } from '../composables/useToast'
import LoadingSpinner from './LoadingSpinner.vue'

interface Props {
  todo?: Todo | null
  todoTypes: TodoType[]
}

const emit = defineEmits<{
  save: [todoData: any]
  close: []
}>()

const props = withDefaults(defineProps<Props>(), {
  todo: null
})

const title = ref('')
const description = ref('')
const typeId = ref('')
const due_date = ref('')
const completed = ref(false)

watch(
  () => props.todo,
  (newTodo) => {
    if (newTodo) {
      title.value = newTodo.title
      description.value = newTodo.description
      typeId.value = newTodo.typeId
      completed.value = newTodo.completed
      if (newTodo.due_date) {
          due_date.value = newTodo.due_date.split('T')[0]
      }

    } else {
      resetForm()
    }
  },
  { immediate: true }
)

const resetForm = () => {
  title.value = ''
  description.value = ''
  typeId.value = props.todoTypes[0]?.id || ''
  due_date.value = ''
  completed.value = false
}

const { isPostingTodo, isUpdatingTodo } = useTodoStore()
const isWorking = computed(() => props.todo ? isUpdatingTodo.value : isPostingTodo.value)
const toast = useToast()

const handleSubmit = () => {

  if (!title.value.trim()) {
    toast.show('Por favor, preencha o título da tarefa', 'error')
    return
  }

  if (!typeId.value) {
    toast.show('Por favor, selecione um tipo de tarefa', 'error')
    return
  }

  if (!due_date.value) {
    toast.show('Por favor, selecione uma data de vencimento de tarefa', 'error')
    return
  }

   if (!description.value) {
    toast.show('Por favor, selecione uma descrição de tarefa', 'error')
    return
  }

  const todoData = {
    title: title.value,
    description: description.value,
    typeId: typeId.value,
    completed: completed.value,
    due_date: due_date.value ? new Date(due_date.value): new Date()
  }

  emit('save', todoData)
}

const handleClose = () => {
  resetForm()
  emit('close')
}
</script>

<template>
  <div class="modal-overlay" @click.self="handleClose">
    <div class="modal">
      <div class="modal-header">
        <h3>{{ todo && todo.title && todo.title.length > 0 ? 'Editar Tarefa' : 'Nova Tarefa' }}</h3>
        <button @click="handleClose" class="close-btn">×</button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-body">
        <div class="form-group">
          <label for="title">Título *</label>
          <input
            id="title"
            v-model="title"
            type="text"
            placeholder="Ex: Fazer compras"
            required
            :disabled="isWorking"
          />
        </div>

        <div class="form-group">
          <label for="description">Descrição</label>
          <textarea
            id="description"
            v-model="description"
            placeholder="Descreva a tarefa..."
            rows="4"
            required
            :disabled="isWorking"
          ></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="type">Tipo de Tarefa *</label>
            <select v-model="typeId" id="type" required :disabled="isWorking">
              <option value="">Selecione um tipo</option>
              <option v-for="type in todoTypes" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="due_date">Data de Vencimento</label>
            <input
              id="due_date"
              v-model="due_date"
              type="date"
              required
              :disabled="isWorking"
            />
          </div>
        </div>

        <div class="form-group checkbox">
          <label for="completed">
            <input
              id="completed"
              v-model="completed"
              type="checkbox"
              :disabled="isWorking"
            />
            <span>Tarefa concluída</span>
          </label>
        </div>

        <div class="modal-footer">
          <button type="button" @click="handleClose" class="btn btn-secondary btn-border">
            Cancelar
          </button>
          <button type="submit" class="btn btn-primary btn-border" :disabled="isWorking">
            <span v-if="isWorking" style="display:inline-flex;align-items:center;gap:8px"><LoadingSpinner /> <span>{{  todo && todo.title && todo.title.length > 0 ? 'Atualizando...' : 'Criando...' }}</span></span>
            <span v-else>{{  todo && todo.title && todo.title.length > 0 ? 'Atualizar' : 'Criar' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>


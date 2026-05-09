<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

import logoImg from '../assets/image.png'

const router = useRouter()
const { login } = useAuth()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const handleLogin = async () => {
  error.value = ''
  loading.value = true

  if (!email.value || !password.value) {
    error.value = 'Por favor, preencha todos os campos'
    loading.value = false
    return
  }

  try {
    const success = await login(email.value, password.value)
    if (success) {
      router.push('/')
    } else {
      error.value = 'Email ou senha inválidos'
    }
  } catch (err) {
    error.value = 'Erro ao fazer login'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
  <div class="login-card">
      <h1 class="logo flex-center"><span class="d-none">petiko</span><img :src="logoImg" alt="logo petiko"></h1>
      <p class="subtitle text-center flex-center">Gerencie suas tarefas</p>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div class="form-group">
          <label for="password">Senha</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="••••••••"
            required
          />
        </div>

        <button v-if="!loading" type="submit" class="btn btn-primary btn-border">
          Entrar
        </button>
        <button v-else type="button" class="btn btn-primary btn-border" disabled>
          Entrando...
        </button>

        <div v-if="error" class="error-message">{{ error }}</div>

        <p class="demo-tip">Demo: use qualquer email e senha</p>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* Keep only layout-specific rules here; generic form/button styles moved to _components.scss */
.login-container { display:flex; align-items:center; justify-content:center; min-height:100vh; background: linear-gradient(135deg, var(--color-primary) 0%, #764ba2 100%); }
.login-card { background:white; border-radius:10px; box-shadow:0 10px 30px rgba(0,0,0,0.2); padding:40px; width:100%; max-width:400px }
.demo-tip { text-align:center; color:#999; font-size:12px; margin-top:10px }
.error-message { color: var(--color-error); font-size:14px; text-align:center; padding:10px; background:#f8d7da; border-radius:6px }
</style>

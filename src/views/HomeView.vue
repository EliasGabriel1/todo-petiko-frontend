<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import Nav from '../components/Nav.vue'

const router = useRouter()
const { user, logout } = useAuth()

const handleLogout = () => {
  logout()
  router.push('/login')
}
</script>

<template>
  <div class="home-container">
    <Nav :user-email="user?.email" :page="'home'" @logout="handleLogout" />

    <main class="main-content">
      <div class="dashboard">
        <h2>Dashboard</h2>
        <div class="welcome-message">
          <p>Bem-vindo ao Petiko Todo! 👋</p>
          <p>Use o menu acima para gerenciar seus tipos de tarefas e visualizar todas as suas tarefas.</p>
        </div>

        <div class="quick-links">
          <router-link to="/todo-types" class="quick-link-card">
            <h3>📋 Gerenciar Tipos</h3>
            <p>Crie e organize categorias de tarefas</p>
          </router-link>
          <router-link to="/todos" class="quick-link-card">
            <h3>✓ Minhas Tarefas</h3>
            <p>Veja, crie e gerenciea suas tarefas</p>
          </router-link>
        </div>
      </div>
    </main>
  </div>
</template>


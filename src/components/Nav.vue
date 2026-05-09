<script setup lang="ts">
import logoImg from '../assets/image.png'
import userImg from '../assets/user.png'

const props = defineProps<{ userEmail?: string, page?: string }>()
const emit = defineEmits<{
  logout: []
}>()

const handleLogout = () => emit('logout')
</script>

<template>
  <nav class="navbar">
    <div class="navbar-content">
      <h1 class="logo"><span class="d-none">petiko</span><img :src="logoImg" alt="logo petiko"></h1>
      <div class="nav-links">
        <router-link to="/" class="nav-link" :class="{ active: props.page === 'home' }">Dashboard</router-link>
        <router-link to="/todo-types" class="nav-link" :class="{ active: props.page === 'todo-types' }">Tipos de Todo</router-link>
        <router-link to="/todos" class="nav-link" :class="{ active: props.page === 'todos' }">Tarefas</router-link>
      </div>
      <div class="user-info" v-if="props.userEmail">
        <div class="user-info-dados flex-center">
            <img :src="userImg" alt="user icon" class="user-icon">
            <span>{{ props.userEmail }}</span>
        </div>
        <button @click="handleLogout" class="btn btn-primary btn-border">Sair</button>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar { background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 0; position: sticky; top:0; z-index:100 }
.navbar-content { max-width:1200px; margin:0 auto; display:flex; align-items:center; justify-content:space-between; padding:15px 20px }
.logo { font-size:22px; font-weight:700; color:var(--color-primary); margin:0 }
.nav-links { display:flex; gap:30px }
.nav-link { color:#666; text-decoration:none; font-weight:500; transition: color 0.3s }
.nav-link:hover, .nav-link.active { color: var(--color-primary) }
</style>

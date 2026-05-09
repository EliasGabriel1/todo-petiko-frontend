import { ref, computed } from 'vue'
import axios from 'axios'

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const isAuthenticated = ref(false)
const user = ref<any | null>(null)

export function useAuth() {
  const login = async (email: string, password: string) => {
    try {
      const res = await axios.post(`${apiUrl}/api/auth/login`, { email, password })
      const token = res.data?.token ?? res.data?.access_token ?? res.data?.accessToken ?? null
      if (!token) return false
      localStorage.setItem('authToken', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const me = await axios.get(`${apiUrl}/api/auth/me`)
      user.value = me.data
      isAuthenticated.value = true
      return true
    } catch (err) {
      console.error('Login failed', err)
      return false
    }
  }

  const logout = () => {
    user.value = null
    isAuthenticated.value = false
    localStorage.removeItem('authToken')
    delete axios.defaults.headers.common['Authorization']
  }

  const checkAuth = async () => {
    const token = localStorage.getItem('authToken')
    if (!token) return;
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    try {
      isAuthenticated.value = true
      const me = await axios.get(`${apiUrl}/api/auth/me`)
      user.value = me.data
    } catch (err) {
      console.warn('Stored token invalid, clearing', err)
      logout()
    }
  }

  return {
    isAuthenticated: computed(() => isAuthenticated.value),
    user: computed(() => user.value),
    login,
    logout,
    checkAuth
  }
}

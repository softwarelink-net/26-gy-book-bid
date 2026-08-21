import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api, clearAuth, getStoredUser, getToken, setStoredUser, setToken } from '@/api/client'
import type { Role, UserInfo } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken())
  const user = ref<UserInfo | null>(getStoredUser<UserInfo>())

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const role = computed(() => user.value?.role)

  async function login(username: string, password: string) {
    const res = await api<{ data: { token: string; user: UserInfo } }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    token.value = res.data.token
    user.value = res.data.user
    setToken(res.data.token)
    setStoredUser(res.data.user)
    return res.data.user
  }

  function logout() {
    token.value = null
    user.value = null
    clearAuth()
  }

  function hasRole(roles?: Role[]) {
    if (!roles || roles.length === 0) return true
    if (!user.value) return false
    return roles.includes(user.value.role)
  }

  return { token, user, isAuthenticated, role, login, logout, hasRole }
})

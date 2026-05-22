import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/user'
import { login as loginApi, getCurrentUser } from '@/api/auth'
import {
  getToken,
  setToken,
  setRefreshToken,
  getUserInfo,
  setUserInfo,
  clearAuth
} from '@/utils/storage'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken())
  const user = ref<User | null>(getUserInfo())

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.is_admin ?? false)

  async function login(username: string, password: string) {
    const res = await loginApi({ username, password })
    const data = res.data

    if (!data.user.is_admin) {
      throw new Error('权限不足，仅管理员可登录后台')
    }

    token.value = data.access_token
    user.value = data.user

    setToken(data.access_token)
    setRefreshToken(data.refresh_token)
    setUserInfo(data.user)
  }

  async function fetchUserInfo() {
    const res = await getCurrentUser()
    user.value = res.data.user
    setUserInfo(res.data.user)
  }

  function logout() {
    token.value = null
    user.value = null
    clearAuth()
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    login,
    fetchUserInfo,
    logout
  }
})

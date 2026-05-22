import request from './index'
import type { LoginResponse, User } from '@/types/user'

/** 用户登录 */
export function login(data: { username: string; password: string }) {
  return request.post<LoginResponse>('/api/auth/login', data)
}

/** 获取当前用户信息 */
export function getCurrentUser() {
  return request.get<{ user: User }>('/api/auth/me')
}

/** 修改密码 */
export function changePassword(data: { old_password: string; new_password: string }) {
  return request.post<{ message: string }>('/api/auth/change-password', data)
}

/** 刷新Token */
export function refreshToken(refreshToken: string) {
  return request.post<{ access_token: string }>('/api/auth/refresh', null, {
    headers: { Authorization: `Bearer ${refreshToken}` }
  })
}

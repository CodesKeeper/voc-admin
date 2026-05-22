import request from './index'
import type { UserListResponse, UserProgressResponse } from '@/types/user'

/** 获取用户列表 */
export function getUserList(params: { page?: number; per_page?: number }) {
  return request.get<UserListResponse>('/admin/users', { params })
}

/** 更新用户信息 */
export function updateUser(userId: number, data: { is_active?: boolean; is_admin?: boolean }) {
  return request.put<{ message: string }>(`/admin/users/${userId}`, data)
}

/** 删除用户 */
export function deleteUser(userId: number) {
  return request.delete<{ message: string }>(`/admin/users/${userId}`)
}

/** 查看用户学习进度 */
export function getUserProgress(userId: number) {
  return request.get<UserProgressResponse>(`/admin/users/${userId}/words`)
}

/** 通用 API 响应 */
export interface ApiResponse<T = any> {
  message?: string
  error?: string
  data?: T
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  total: number
  page: number
  pages: number
  items: T[]
}

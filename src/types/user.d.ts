/** 用户信息 */
export interface User {
  id: number
  username: string
  email: string
  is_admin: boolean
  is_active: boolean
  created_at: string
}

/** 登录响应 */
export interface LoginResponse {
  message: string
  access_token: string
  refresh_token: string
  user: User
}

/** 用户列表响应 */
export interface UserListResponse {
  users: User[]
  total: number
  page: number
  pages: number
}

/** 用户学习进度统计 */
export interface UserWordStats {
  total_words: number
  learning: number
  mastered: number
  difficult: number
  multiMeaning: number
}

/** 用户学习记录 */
export interface UserWordRecord {
  word_id: number
  word: string
  status: string
  note: string
  isBlurred: boolean
  updated_at: string
}

/** 用户学习进度响应 */
export interface UserProgressResponse {
  user: User
  stats: UserWordStats
  records: UserWordRecord[]
}

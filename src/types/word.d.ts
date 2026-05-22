/** 全局词库单词 */
export interface Word {
  id: number
  word: string
  meaning: string
  created_at: string
}

/** 词库列表响应 */
export interface WordListResponse {
  words: Word[]
  total: number
  page: number
  pages: number
}

/** 添加单词请求 */
export interface AddWordRequest {
  word: string
  meaning: string
}

/** 批量添加响应 */
export interface BatchAddResponse {
  message: string
  added_count: number
  skipped_count: number
}

/** 系统统计响应 */
export interface SystemStats {
  total_users: number
  total_words: number
  total_user_words: number
  word_stats: {
    learning: number
    mastered: number
    difficult: number
  }
}

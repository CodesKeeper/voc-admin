import request from './index'
import type { WordListResponse, Word, BatchAddResponse, SystemStats, AddWordRequest } from '@/types/word'

/** 获取系统统计 */
export function getSystemStats() {
  return request.get<SystemStats>('/admin/stats')
}

/** 获取词库列表 */
export function getWordList(params: { page?: number; per_page?: number; search?: string }) {
  return request.get<WordListResponse>('/admin/words', { params })
}

/** 添加单词 */
export function addWord(data: AddWordRequest) {
  return request.post<{ message: string; word: Word }>('/admin/words', data)
}

/** 批量添加单词 */
export function batchAddWords(data: { words: AddWordRequest[] }) {
  return request.post<BatchAddResponse>('/admin/words/batch', data)
}

/** 编辑单词 */
export function updateWord(wordId: number, data: { word?: string; meaning?: string }) {
  return request.put<{ message: string; word: Word }>(`/admin/words/${wordId}`, data)
}

/** 删除单词 */
export function deleteWord(wordId: number) {
  return request.delete<{ message: string }>(`/admin/words/${wordId}`)
}

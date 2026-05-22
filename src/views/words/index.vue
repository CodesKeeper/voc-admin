<template>
  <div class="page-container">
    <div class="page-header">
      <h2>词库管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>添加单词
        </el-button>
        <el-button type="success" @click="batchDialogVisible = true">
          <el-icon><Upload /></el-icon>批量导入
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card">
      <el-form inline>
        <el-form-item label="搜索单词">
          <el-input
            v-model="searchKeyword"
            placeholder="输入单词搜索"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
            style="width: 250px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 单词表格 -->
    <el-card shadow="never">
      <el-table :data="wordList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="word" label="单词" min-width="150">
          <template #default="{ row }">
            <span class="word-text">{{ row.word }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="meaning" label="释义" min-width="300" show-overflow-tooltip />
        <el-table-column prop="created_at" label="创建时间" width="170">
          <template #default="{ row }">
            {{ formatTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.perPage"
          :total="pagination.total"
          :page-sizes="[20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchWords"
          @current-change="fetchWords"
        />
      </div>
    </el-card>

    <!-- 新增/编辑单词对话框 -->
    <WordFormDialog
      v-model:visible="formDialogVisible"
      :word="currentWord"
      @success="fetchWords"
    />

    <!-- 批量导入对话框 -->
    <BatchImportDialog
      v-model:visible="batchDialogVisible"
      @success="fetchWords"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getWordList, deleteWord } from '@/api/word'
import type { Word } from '@/types/word'
import WordFormDialog from './components/WordFormDialog.vue'
import BatchImportDialog from './components/BatchImportDialog.vue'

const loading = ref(false)
const wordList = ref<Word[]>([])
const searchKeyword = ref('')
const pagination = ref({
  page: 1,
  perPage: 50,
  total: 0
})

const formDialogVisible = ref(false)
const batchDialogVisible = ref(false)
const currentWord = ref<Word | null>(null)

function formatTime(time: string) {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

async function fetchWords() {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.page,
      per_page: pagination.value.perPage
    }
    if (searchKeyword.value) {
      params.search = searchKeyword.value
    }
    const res = await getWordList(params)
    wordList.value = res.data.words
    pagination.value.total = res.data.total
  } catch (error) {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.value.page = 1
  fetchWords()
}

function handleAdd() {
  currentWord.value = null
  formDialogVisible.value = true
}

function handleEdit(word: Word) {
  currentWord.value = { ...word }
  formDialogVisible.value = true
}

async function handleDelete(word: Word) {
  try {
    await ElMessageBox.confirm(
      `确定删除单词 "${word.word}" 吗？同时会删除所有用户对该单词的学习记录！`,
      '确认删除',
      { type: 'error', confirmButtonText: '确认删除', cancelButtonText: '取消' }
    )
    await deleteWord(word.id)
    ElMessage.success('删除成功')
    fetchWords()
  } catch (error: any) {
    if (error !== 'cancel') {
      // 非取消操作的错误
    }
  }
}

onMounted(() => {
  fetchWords()
})
</script>

<style scoped lang="scss">
.header-actions {
  display: flex;
  gap: 10px;
}

.search-card {
  margin-bottom: 16px;

  :deep(.el-card__body) {
    padding-bottom: 2px;
  }
}

.word-text {
  font-weight: 500;
  color: #303133;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

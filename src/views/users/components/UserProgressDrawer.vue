<template>
  <el-drawer
    :model-value="visible"
    @update:model-value="$emit('update:visible', $event)"
    title="用户学习进度"
    size="600px"
    direction="rtl"
  >
    <div v-loading="loading">
      <!-- 用户信息 -->
      <div v-if="progressData" class="progress-content">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="用户名">{{ progressData.user.username }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ progressData.user.email }}</el-descriptions-item>
          <el-descriptions-item label="注册时间">{{ formatTime(progressData.user.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="总单词数">{{ progressData.stats.total_words }}</el-descriptions-item>
        </el-descriptions>

        <!-- 学习统计 -->
        <div class="stats-section">
          <h4>学习统计</h4>
          <el-row :gutter="12">
            <el-col :span="6">
              <el-statistic title="学习中" :value="progressData.stats.learning">
                <template #prefix><el-icon style="color:#409eff"><Loading /></el-icon></template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="已掌握" :value="progressData.stats.mastered">
                <template #prefix><el-icon style="color:#67c23a"><CircleCheck /></el-icon></template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="困难词" :value="progressData.stats.difficult">
                <template #prefix><el-icon style="color:#f56c6c"><Warning /></el-icon></template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="一词多义" :value="progressData.stats.multiMeaning">
                <template #prefix><el-icon style="color:#e6a23c"><Star /></el-icon></template>
              </el-statistic>
            </el-col>
          </el-row>
        </div>

        <!-- 学习记录列表 -->
        <div class="records-section">
          <h4>学习记录 (共 {{ progressData.records.length }} 条)</h4>
          <el-table :data="paginatedRecords" size="small" max-height="400">
            <el-table-column prop="word" label="单词" width="120" />
            <el-table-column label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="note" label="笔记" show-overflow-tooltip />
            <el-table-column prop="updated_at" label="更新时间" width="150">
              <template #default="{ row }">
                {{ formatTime(row.updated_at) }}
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            v-if="progressData.records.length > recordPageSize"
            v-model:current-page="recordPage"
            :page-size="recordPageSize"
            :total="progressData.records.length"
            layout="prev, pager, next"
            small
            class="records-pagination"
          />
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { getUserProgress } from '@/api/user'
import type { UserProgressResponse } from '@/types/user'

const props = defineProps<{
  visible: boolean
  userId: number
}>()

defineEmits<{
  'update:visible': [value: boolean]
}>()

const loading = ref(false)
const progressData = ref<UserProgressResponse | null>(null)
const recordPage = ref(1)
const recordPageSize = 50

const paginatedRecords = computed(() => {
  if (!progressData.value) return []
  const start = (recordPage.value - 1) * recordPageSize
  return progressData.value.records.slice(start, start + recordPageSize)
})

function formatTime(time: string) {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

function getStatusType(status: string) {
  const map: Record<string, string> = {
    learning: '',
    mastered: 'success',
    difficult: 'danger',
    multiMeaning: 'warning'
  }
  return map[status] || 'info'
}

function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    learning: '学习中',
    mastered: '已掌握',
    difficult: '困难',
    multiMeaning: '多义'
  }
  return map[status] || status
}

async function fetchProgress() {
  if (!props.userId) return
  loading.value = true
  recordPage.value = 1
  try {
    const res = await getUserProgress(props.userId)
    progressData.value = res.data
  } catch (error) {
    // 错误已在拦截器中处理
  } finally {
    loading.value = false
  }
}

watch(
  () => props.visible,
  (val) => {
    if (val && props.userId) {
      fetchProgress()
    } else {
      progressData.value = null
    }
  }
)
</script>

<style scoped lang="scss">
.progress-content {
  padding: 0 10px;
}

.stats-section {
  margin: 20px 0;

  h4 {
    margin-bottom: 12px;
    color: #303133;
  }
}

.records-section {
  margin-top: 20px;

  h4 {
    margin-bottom: 12px;
    color: #303133;
  }
}

.records-pagination {
  margin-top: 12px;
  justify-content: center;
}
</style>

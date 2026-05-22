<template>
  <div class="page-container">
    <div class="page-header">
      <h2>仪表盘</h2>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-icon" style="background: #409eff20; color: #409eff">
            <el-icon :size="28"><User /></el-icon>
          </div>
          <div class="stats-info">
            <div class="stats-value">{{ stats.total_users }}</div>
            <div class="stats-label">注册用户数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-icon" style="background: #67c23a20; color: #67c23a">
            <el-icon :size="28"><Reading /></el-icon>
          </div>
          <div class="stats-info">
            <div class="stats-value">{{ stats.total_words }}</div>
            <div class="stats-label">词库总量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-icon" style="background: #e6a23c20; color: #e6a23c">
            <el-icon :size="28"><Document /></el-icon>
          </div>
          <div class="stats-info">
            <div class="stats-value">{{ stats.total_user_words }}</div>
            <div class="stats-label">学习记录总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stats-card">
          <div class="stats-icon" style="background: #f56c6c20; color: #f56c6c">
            <el-icon :size="28"><TrendCharts /></el-icon>
          </div>
          <div class="stats-info">
            <div class="stats-value">{{ masteredRate }}%</div>
            <div class="stats-label">平均掌握率</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>学习状态分布</span>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>数据概览</span>
          </template>
          <div ref="barChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { getSystemStats } from '@/api/word'
import type { SystemStats } from '@/types/word'

const stats = ref<SystemStats>({
  total_users: 0,
  total_words: 0,
  total_user_words: 0,
  word_stats: { learning: 0, mastered: 0, difficult: 0 }
})

const masteredRate = computed(() => {
  const total = stats.value.total_user_words
  if (total === 0) return 0
  return ((stats.value.word_stats.mastered / total) * 100).toFixed(1)
})

const pieChartRef = ref<HTMLElement>()
const barChartRef = ref<HTMLElement>()
let pieChart: echarts.ECharts | null = null
let barChart: echarts.ECharts | null = null

async function fetchStats() {
  try {
    const res = await getSystemStats()
    stats.value = res.data
    renderCharts()
  } catch (error) {
    // 错误已在拦截器中处理
  }
}

function renderCharts() {
  // 饼图 - 学习状态分布
  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
    pieChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: '0%' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, formatter: '{b}\n{c}' },
          data: [
            { value: stats.value.word_stats.learning, name: '学习中', itemStyle: { color: '#409eff' } },
            { value: stats.value.word_stats.mastered, name: '已掌握', itemStyle: { color: '#67c23a' } },
            { value: stats.value.word_stats.difficult, name: '困难词', itemStyle: { color: '#f56c6c' } }
          ]
        }
      ]
    })
  }

  // 柱状图 - 数据概览
  if (barChartRef.value) {
    barChart = echarts.init(barChartRef.value)
    barChart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: ['学习中', '已掌握', '困难词']
      },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          data: [
            { value: stats.value.word_stats.learning, itemStyle: { color: '#409eff' } },
            { value: stats.value.word_stats.mastered, itemStyle: { color: '#67c23a' } },
            { value: stats.value.word_stats.difficult, itemStyle: { color: '#f56c6c' } }
          ],
          barWidth: '40%',
          itemStyle: { borderRadius: [4, 4, 0, 0] }
        }
      ]
    })
  }
}

function handleResize() {
  pieChart?.resize()
  barChart?.resize()
}

onMounted(() => {
  fetchStats()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  pieChart?.dispose()
  barChart?.dispose()
})
</script>

<style scoped lang="scss">
.stats-row {
  margin-bottom: 20px;
}

.stats-card {
  :deep(.el-card__body) {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
  }

  .stats-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .stats-info {
    .stats-value {
      font-size: 24px;
      font-weight: 700;
      color: #303133;
    }
    .stats-label {
      font-size: 13px;
      color: #909399;
      margin-top: 4px;
    }
  }
}

.chart-row {
  margin-bottom: 20px;
}

.chart-container {
  width: 100%;
  height: 320px;
}
</style>

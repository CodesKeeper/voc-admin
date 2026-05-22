<template>
  <el-dialog
    :model-value="visible"
    @update:model-value="$emit('update:visible', $event)"
    title="批量导入单词"
    width="600px"
    @close="resetForm"
  >
    <el-tabs v-model="importMode">
      <el-tab-pane label="逐行输入" name="text">
        <el-alert
          title="格式说明：每行一个单词，单词和释义用英文逗号或Tab分隔"
          type="info"
          :closable="false"
          show-icon
          class="format-tip"
        />
        <el-input
          v-model="textInput"
          type="textarea"
          :rows="10"
          placeholder="ephemeral,adj. 短暂的&#10;ubiquitous,adj. 无处不在的&#10;..."
        />
      </el-tab-pane>
      <el-tab-pane label="JSON导入" name="json">
        <el-alert
          title='格式说明：JSON数组，每项包含 word 和 meaning 字段'
          type="info"
          :closable="false"
          show-icon
          class="format-tip"
        />
        <el-input
          v-model="jsonInput"
          type="textarea"
          :rows="10"
          placeholder='[&#10;  {"word": "ephemeral", "meaning": "adj. 短暂的"},&#10;  {"word": "ubiquitous", "meaning": "adj. 无处不在的"}&#10;]'
        />
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <div class="dialog-footer">
        <span class="preview-count" v-if="parsedWords.length > 0">
          已解析 {{ parsedWords.length }} 个单词
        </span>
        <el-button @click="$emit('update:visible', false)">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          确认导入
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { batchAddWords } from '@/api/word'
import type { AddWordRequest } from '@/types/word'

defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'success': []
}>()

const importMode = ref('text')
const textInput = ref('')
const jsonInput = ref('')
const submitting = ref(false)

const parsedWords = computed<AddWordRequest[]>(() => {
  if (importMode.value === 'text') {
    return parseTextInput(textInput.value)
  } else {
    return parseJsonInput(jsonInput.value)
  }
})

function parseTextInput(text: string): AddWordRequest[] {
  if (!text.trim()) return []
  const lines = text.split('\n').filter(line => line.trim())
  const words: AddWordRequest[] = []

  for (const line of lines) {
    // 支持逗号或Tab分隔
    const separator = line.includes('\t') ? '\t' : ','
    const parts = line.split(separator)
    if (parts.length >= 2) {
      const word = parts[0].trim()
      const meaning = parts.slice(1).join(separator).trim()
      if (word && meaning) {
        words.push({ word, meaning })
      }
    }
  }
  return words
}

function parseJsonInput(text: string): AddWordRequest[] {
  if (!text.trim()) return []
  try {
    const data = JSON.parse(text)
    if (Array.isArray(data)) {
      return data
        .filter((item: any) => item.word && item.meaning)
        .map((item: any) => ({ word: item.word, meaning: item.meaning }))
    }
  } catch {
    // JSON解析失败
  }
  return []
}

function resetForm() {
  textInput.value = ''
  jsonInput.value = ''
  importMode.value = 'text'
}

async function handleSubmit() {
  const words = parsedWords.value
  if (words.length === 0) {
    ElMessage.warning('未解析到有效单词数据，请检查输入格式')
    return
  }

  submitting.value = true
  try {
    const res = await batchAddWords({ words })
    ElMessage.success(res.data.message || `成功导入 ${res.data.added_count} 个单词`)
    emit('update:visible', false)
    emit('success')
  } catch (error) {
    // 错误已在拦截器中处理
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped lang="scss">
.format-tip {
  margin-bottom: 12px;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;

  .preview-count {
    margin-right: auto;
    font-size: 13px;
    color: #67c23a;
  }
}
</style>

<template>
  <el-dialog
    :model-value="visible"
    @update:model-value="$emit('update:visible', $event)"
    :title="isEdit ? '编辑单词' : '添加单词'"
    width="500px"
    @close="resetForm"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="80px"
    >
      <el-form-item label="单词" prop="word">
        <el-input v-model="form.word" placeholder="请输入单词" />
      </el-form-item>
      <el-form-item label="释义" prop="meaning">
        <el-input
          v-model="form.meaning"
          type="textarea"
          :rows="3"
          placeholder="请输入中文释义"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="$emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        {{ isEdit ? '保存修改' : '确认添加' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { addWord, updateWord } from '@/api/word'
import type { Word } from '@/types/word'

const props = defineProps<{
  visible: boolean
  word: Word | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'success': []
}>()

const formRef = ref<FormInstance>()
const submitting = ref(false)
const form = ref({
  word: '',
  meaning: ''
})

const isEdit = computed(() => !!props.word)

const rules: FormRules = {
  word: [{ required: true, message: '请输入单词', trigger: 'blur' }],
  meaning: [{ required: true, message: '请输入释义', trigger: 'blur' }]
}

watch(() => props.visible, (val) => {
  if (val && props.word) {
    form.value.word = props.word.word
    form.value.meaning = props.word.meaning
  }
})

function resetForm() {
  form.value = { word: '', meaning: '' }
  formRef.value?.resetFields()
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate()

  submitting.value = true
  try {
    if (isEdit.value && props.word) {
      await updateWord(props.word.id, {
        word: form.value.word,
        meaning: form.value.meaning
      })
      ElMessage.success('修改成功')
    } else {
      await addWord({
        word: form.value.word,
        meaning: form.value.meaning
      })
      ElMessage.success('添加成功')
    }
    emit('update:visible', false)
    emit('success')
  } catch (error) {
    // 错误已在拦截器中处理
  } finally {
    submitting.value = false
  }
}
</script>

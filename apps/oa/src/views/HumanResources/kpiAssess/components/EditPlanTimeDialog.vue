<template>
  <el-dialog
    v-model="dialogVisible"
    title="修改评估时间"
    width="400px"
    append-to-body
    :close-on-click-modal="false"
  >
    <el-form :model="form" label-width="100px" class="mt-[20px]">
      <el-form-item label="评估开始时间">
        <el-date-picker
          v-model="form.commentStartDate"
          type="date"
          placeholder="选择开始日期"
          value-format="YYYY-MM-DD"
          class="w-full!"
        />
      </el-form-item>
      <el-form-item label="评估结束时间">
        <el-date-picker
          v-model="form.commentEndDate"
          type="date"
          placeholder="选择结束日期"
          value-format="YYYY-MM-DD"
          class="w-full!"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="flex justify-end">
        <Button @click="dialogVisible = false" size="small">取消</Button>
        <Button
          type="primary"
          :loading="loading"
          @click="handleConfirm"
          class="ml-[12px]"
          size="small"
        >
          确定
        </Button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { planEditApi } from '@oa/api/kpiInd'

import { computed, ref, watch } from 'vue'

import {
  ElDatePicker,
  ElDialog,
  ElForm,
  ElFormItem,
  ElMessage,
} from 'element-plus'

import { Button } from '@monorepo/ui'

const props = defineProps<{
  visible: boolean
  data?: any
}>()

const emit = defineEmits(['update:visible', 'refresh'])

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const loading = ref(false)
const form = ref({
  id: '',
  commentStartDate: '',
  commentEndDate: '',
})

watch(
  () => props.visible,
  (val) => {
    if (val && props.data) {
      form.value = {
        id: props.data.id,
        commentStartDate: props.data.commentStartDate || '',
        commentEndDate: props.data.commentEndDate || '',
      }
    }
  }
)

const handleConfirm = async () => {
  if (!form.value.commentStartDate || !form.value.commentEndDate) {
    ElMessage.warning('请选择评估起止时间')
    return
  }

  loading.value = true
  try {
    const res = await planEditApi({
      id: form.value.id,
      commentStartDate: form.value.commentStartDate,
      commentEndDate: form.value.commentEndDate,
    })
    if (res.status) {
      ElMessage.success('修改成功')
      dialogVisible.value = false
      emit('refresh')
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}
</script>

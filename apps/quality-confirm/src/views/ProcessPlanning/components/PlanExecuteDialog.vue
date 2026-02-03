<template>
  <div>
    <Dialog
      v-model:visible="_visible"
      destroy-on-close
      :title="`执行【${processDefinition.name}】流程策划`"
      width="30%"
    >
      <div class="mt-[12px]" ref="container">
        <div class="mt-[12px]">
          <Form :model="form" :rules="rules" label-position="top" ref="formRef">
            <CustomFormItem
              label="执行标题"
              show-type="dialog"
              prop="executionTitle"
              form-type="input"
              :input-full-width="true"
              v-model="form.executionTitle"
            ></CustomFormItem>

            <CustomFormItem
              label="备注"
              show-type="dialog"
              prop="remark"
              form-type="input"
              type="textarea"
              :rows="3"
              :input-full-width="true"
              v-model="form.remark"
            ></CustomFormItem>
          </Form>
        </div>
      </div>

      <template #footer>
        <Button @click="_visible = false" size="small">取消</Button>
        <Button @click="handleSubmit" type="primary" size="small">执行</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { executeProcessPlanVersionApi } from '@quality/api/process'
import { ProcessDefinitionRecord } from '@quality/api/process/types'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

import { Button, CustomFormItem, Dialog, Form } from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    processDefinition: ProcessDefinitionRecord
  }>(),
  {
    processDefinition: () => ({
      id: '',
      name: '',
      description: '',
      createAt: '',
      createBy: '',
      updateAt: '',
      updateBy: '',
      publishedVersionCount: 0,
      totalVersionCount: 0,
    }),
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)

  if (!_visible.value) {
    form.value = {
      executionTitle: '',
      remark: '',
    }
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const form = ref({
  executionTitle: '',
  remark: '',
})

const rules = ref({
  executionTitle: [
    { required: true, message: '请输入执行标题', trigger: 'blur' },
  ],
})

const formRef = ref<FormInstance>()
const handleSubmit = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      console.log(form.value)
      const res = await executeProcessPlanVersionApi({
        processPlanDefinitionId: props.processDefinition.id,
        executionTitle: form.value.executionTitle,
        remark: form.value.remark,
      })

      if (res.status) {
        ElMessage.success('执行成功')
        _visible.value = false
        emit('refresh')
      }
    }
  })
}
</script>

<style scoped lang="scss"></style>

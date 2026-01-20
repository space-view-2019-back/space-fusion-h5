<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            创建流程策划
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="300px"
            label-position="left"
            v-auto-animate
            require-asterisk-position="left"
            class="h-full w-full pb-[30px] pl-[20px]"
            :autoItemWidth="true"
            :scrollToError="true"
            :scroll-into-view-options="{
              block: 'center',
              behavior: 'smooth',
            }"
          >
            <CustomFormItem
              v-model="form.name"
              showType="dialog"
              prop="name"
              form-type="input"
              label-position="top"
              label="流程名称"
              placeholder="请输入流程名称"
              :inputFullWidth="true"
              required
            />

            <CustomFormItem
              v-model="form.modelId"
              showType="dialog"
              prop="modelId"
              form-type="select"
              label-position="top"
              :options="modelList"
              label="型号"
              placeholder="请选择型号"
              :inputFullWidth="true"
              required
            />

            <CustomFormItem
              v-model="form.description"
              showType="dialog"
              form-type="input"
              type="textarea"
              label-position="top"
              :autosize="{ minRows: 4, maxRows: 12 }"
              label="流程描述"
              placeholder="请输入流程描述"
              :inputFullWidth="true"
            />
          </Form>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end">
          <Button @click="handleCancel" size="small">取消</Button>
          <Button type="primary" @click="handleSubmit" size="small">
            保存
          </Button>
        </div>
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import {
  saveProcessDefinitionApi,
  updateProcessDefinitionApi,
} from '@quality/api/process'
import { getAllModelListApi } from '@quality/api/wave/mode'
import { useProcessPlanningStore } from '@quality/store/modules/processPlanning'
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

import { BaseDialog, Button, CustomFormItem, Form, Input } from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const PPStore = useProcessPlanningStore()

const form = ref({
  id: '',
  name: '',
  description: '',
  modelId: '',
})

const rules = ref({
  name: [{ required: true, message: '请输入流程名称', trigger: 'blur' }],
  modelId: [{ required: true, message: '请选择型号', trigger: 'blur' }],
})

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    form.value = {
      id: '',
      name: '',
      modelId: '',
      description: '',
    }
  } else {
    getAllModelList()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const modelList = ref([])
const getAllModelList = async () => {
  const res = await getAllModelListApi()
  if (res.status) {
    modelList.value = res.info.map((item: any) => ({
      label: item.modelName,
      value: item.id,
    }))
    PPStore.setModelList([...modelList.value])
  }
  // modelList.value
}

const handleCancel = () => {
  _visible.value = false
}

eventbus.$on('editProcessPlanDefinition', (row: any) => {
  form.value = row
  _visible.value = true
})

const formRef = ref<FormInstance>()
const handleSubmit = () => {
  formRef.value?.validate(async (valid: any) => {
    if (valid) {
      console.log(form.value, 'form.value')

      if (!form.value.id) {
        // @ts-ignore
        delete form.value.id
      }

      if (form.value.id) {
        const { status } = await updateProcessDefinitionApi(form.value)
        if (status) {
          ElMessage.success('更新成功')
          eventbus.$emit('refreshProcessList', null)
          _visible.value = false
        } else {
          ElMessage.error('更新失败')
        }
        return
      }

      const { status } = await saveProcessDefinitionApi(form.value)
      if (status) {
        ElMessage.success('创建成功')
        eventbus.$emit('refreshProcessList', null)
        _visible.value = false
      } else {
        ElMessage.error('创建失败')
      }
    }
  })
}

onBeforeUnmount(() => {
  eventbus.$off('editProcessPlanDefinition')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none !important;
  }
}
</style>

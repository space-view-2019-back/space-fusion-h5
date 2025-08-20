<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">调整</div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full w-full pb-[30px] pl-[20px]"
          >
            <CustomFormItem
              v-model="form.startDate"
              showType="dialog"
              prop="startDate"
              form-type="datePicker"
              type="datePicker"
              label-position="top"
              label="调整开始时间"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择调整开始时间"
              :inputFullWidth="true"
              required
            />

            <CustomFormItem
              v-model="form.endDate"
              showType="dialog"
              prop="endDate"
              form-type="datePicker"
              type="datePicker"
              label-position="top"
              label="调整完成时间"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择调整完成时间"
              :inputFullWidth="true"
              required
            />

            <CustomFormItem
              v-model="form.description"
              showType="dialog"
              prop="description"
              form-type=""
              label-position="top"
              label="备注"
              placeholder="备注"
              :inputFullWidth="true"
              required
            >
              <Vditor
                :save="save"
                :height="300"
                :theme="themeStore.theme"
                v-model="form.description"
              />
            </CustomFormItem>
          </Form>
        </div>
      </div>
    </BaseDialog>

    <!-- 提交流程确认 -->
    <Dialog
      v-model:visible="visibleExamineProcess"
      modal
      title="提交"
      description=" "
      submit-text="确认"
      width="30%"
    >
      <div>
        <ExamineProcess
          :templateList="ProcessInfo.processNodeList"
          :visible="true"
          class="dialog-examine-process"
          :User="userStore"
          :isMobile="false"
          @cancel="visibleExamineProcess = false"
          @confirm="confirm"
          :class="[loading ? 'use-vxe-loading' : '']"
        />
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { planAdjustApi } from '@planManage/api/contract'
import { getProcessNodeApi } from '@planManage/api/contract'
import { useUserStore } from '@planManage/store'
import { useAppStore, useThemeStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'

import { defineEmits, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import {
  BaseDialog,
  CustomFormItem,
  Dialog,
  ExamineProcess,
  Form,
  Vditor,
} from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const themeStore = useThemeStore()
const appStore = useAppStore()

const props = withDefaults(
  defineProps<{
    visible: boolean
    planType: number | string
  }>(),
  {
    planType: '1',
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)

watch([() => _visible.value], () => {
  emit('update:visible', _visible.value)
  if (!_visible.value) {
    form.value = {
      id: '',
      startDate: '',
      endDate: '',
      description: '',
      processId: '',
    }
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const userStore = useUserStore()

const form = ref({
  id: '',
  startDate: '',
  endDate: '',
  description: '',
  processId: '',
})

const rules = ref({
  startDate: [
    { required: true, message: '请选择调整开始时间', trigger: 'blur' },
  ],
  endDate: [{ required: true, message: '请选择调整完成时间', trigger: 'blur' }],
  description: [{ required: true, message: '请输入备注', trigger: 'blur' }],
})

const ProcessInfo = ref({
  processNodeList: [],
})

const visibleExamineProcess = ref(false)
const getProcessNode = async () => {
  const res = await getProcessNodeApi({
    templateType: '3',
    systemId: appStore.systemId,
    subTemplateType: `3${props.planType}2`,
  })
  // @ts-ignore
  ProcessInfo.value.processNodeList = res.info
}

const loading = ref(false)
const confirm = async () => {
  loading.value = true
  try {
    const res = await planAdjustApi({
      id: form.value.id,
      description: form.value.description,
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      nodeVos: ProcessInfo.value.processNodeList,
    })
    if (res.status) {
      ElMessage.success('调整成功')
      visibleExamineProcess.value = false
      _visible.value = false
      emit('refresh')
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const formRef = ref<FormInstance>()
const handleSubmit = () => {
  formRef.value?.validate((valid: any) => {
    if (valid) {
      visibleExamineProcess.value = true
    }
  })
}

onMounted(() => {
  eventbus.$on('showAdjustDialog', (row: any) => {
    _visible.value = true
    form.value.id = row.id
    form.value.processId = row.processId
    getProcessNode()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('showAdjustDialog')
})

const save = () => {
  console.log('save')
}

const uploadFileApi = (file: File) => {
  console.log('uploadFileApi', file)
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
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
        color: var(--success) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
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
    display: none;
  }
}
</style>

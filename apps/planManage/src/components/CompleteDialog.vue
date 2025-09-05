<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="appStore.isMobile ? false : true"
      :isFullScreen="appStore.isMobile ? true : false"
      destroy-on-close
      :customClass="
        appStore.isMobile
          ? 'classify-dialog-mobile classify-dialog'
          : 'classify-dialog'
      "
      @confirm="handConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">完成</div>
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
            :scroll-to-error="true"
            require-asterisk-position="left"
            class="h-full w-full pb-[30px] pl-[20px]"
          >
            <CustomFormItem
              v-model="form.runDate"
              showType="dialog"
              prop="runDate"
              form-type="datePicker"
              type="datePicker"
              label-position="top"
              label="实际开始时间"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择实际开始时间"
              :inputFullWidth="true"
              required
            />

            <CustomFormItem
              v-if="isOverEndTime"
              v-model="form.delayType"
              showType="dialog"
              prop="delayType"
              form-type="select"
              label-position="top"
              label="推迟原因"
              placeholder="请选择推迟原因"
              :inputFullWidth="true"
              :options="DelayReasonOptions"
              required
            />

            <CustomFormItem
              v-if="isOverEndTime && !appStore.isMobile"
              v-model="form.delayDesc"
              showType="dialog"
              prop="delayDesc"
              form-type=""
              label-position="top"
              label="详细原因说明"
              placeholder="详细原因说明"
              :inputFullWidth="true"
              required
            >
              <Vditor
                :save="save"
                :height="300"
                :theme="themeStore.theme"
                v-model="form.delayDesc"
              />
            </CustomFormItem>

            <CustomFormItem
              v-if="isOverEndTime && appStore.isMobile"
              v-model="form.delayDesc"
              showType="dialog"
              prop="delayDesc"
              form-type="input"
              type="textarea"
              label-position="top"
              :autosize="{ minRows: 1, maxRows: 12 }"
              label="备注"
              placeholder="备注"
              :inputFullWidth="true"
              required
            />

            <!-- 文件上传 -->
            <!-- <CustomFormItem
              v-model="form.fileList"
              showType="dialog"
              prop="fileList"
              form-type=""
              label-position="top"
              label="成果文件"
              :inputFullWidth="true"
              required
            >
              <div class="w-full">
                <UploadList v-model:file-list="form.fileList" />
              </div>
            </CustomFormItem> -->
          </Form>
        </div>

        <div class="mt-[12px]"></div>
      </div>
    </BaseDialog>

    <!-- 提交流程确认 -->
    <Dialog
      v-model:visible="visibleExamineProcess"
      modal
      title="提交"
      description=" "
      submit-text="确认"
      :width="appStore.isMobile ? '90%' : '30%'"
    >
      <div>
        <ExamineProcess
          :templateList="ProcessInfo.processNodeList"
          :visible="true"
          class="dialog-examine-process"
          :user="userStore"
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
import { Search } from '@element-plus/icons-vue'
import { getSendDetailApi } from '@oa/api/space-cloud-office-platform/documentManage'
import {
  fileRemoteUploadApi,
  getProcessNodeApi,
  getSystemTimeApi,
  planCompleteApi,
} from '@planManage/api/contract'
import { getProcessNodeRES } from '@planManage/api/contract/types'
import { DelayReasonOptions } from '@planManage/enums'
import {
  useAppStore,
  useBaseStore,
  useThemeStore,
  useUserStore,
} from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'

import { defineEmits, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Dialog,
  ExamineProcess,
  Form,
  Input,
  UploadList,
  Vditor,
} from '@monorepo/ui'

const container = ref<HTMLDivElement>()

const props = withDefaults(
  defineProps<{
    visible: boolean
    planType?: number | string
  }>(),
  {
    planType: '1',
  }
)

const appStore = useAppStore()
const baseStore = useBaseStore()

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    form.value = {
      id: 0,
      runDate: '',
      delayType: '',
      delayDesc: '',
      fileList: [],
      processId: '',
      endDate: '',
    }
    isOverEndTime.value = false
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const userStore = useUserStore()
const themeStore = useThemeStore()

const form = ref({
  id: 0,
  runDate: '',
  delayType: '',
  delayDesc: '',
  fileList: [],
  processId: '',
  endDate: '',
})

const rules = ref({
  runDate: [{ required: true, message: '请选择实际开始时间', trigger: 'blur' }],
  delayType: [{ required: true, message: '请选择推迟原因', trigger: 'blur' }],
  delayDesc: [{ required: true, message: '请输入推迟原因', trigger: 'blur' }],
})

// 判断是否超出结束时间
const isOverEndTime = ref(false)
const getSystemTime = async () => {
  const res = await getSystemTimeApi()
  const systemTime = res.info as string
  const endDate = new Date(form.value.endDate).getTime() / 1000
  if (Number(systemTime) > endDate) {
    isOverEndTime.value = true
    ElMessage.warning('超出结束时间')
  }
}

const currentRow = ref()
onMounted(() => {
  eventbus.$on('showCompleteDialog', (row: any) => {
    _visible.value = true
    form.value.id = row.id
    form.value.processId = row.processId
    form.value.endDate = row.endDate
    currentRow.value = row
    getProcessInfo()
    getSystemTime()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('showCompleteDialog')
})

const getProcessInfo = async () => {
  if (!form.value.processId) {
    return
  }
  const res = await getProcessNodeApi({
    templateType: '3',
    systemId: appStore.systemId,
    subTemplateType: `3${props.planType}5`,
  })
  // @ts-ignore
  ProcessInfo.value.processNodeList = res.info

  // 判断最后一个节点类型是否为 6
  const lastNode =
    ProcessInfo.value.processNodeList[
      ProcessInfo.value.processNodeList.length - 1
    ]
  if (lastNode.nodeType === 7) {
    const user = baseStore.userMap[currentRow.value[lastNode.applyKey]]
    lastNode.handleInfos = [
      // @ts-ignore
      {
        avatar: user.key,
        id: user.value,
        nickname: user.label,
        rootDeptId: user.key1,
      },
    ]
  }
}

const formRef = ref<FormInstance>()

const ProcessInfo = ref<{ processNodeList: getProcessNodeRES[] }>({
  processNodeList: [],
})

const visibleExamineProcess = ref(false)
const handConfirm = async () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      visibleExamineProcess.value = true
    }
  })
}

const loading = ref(false)
const confirm = async () => {
  loading.value = true
  try {
    const res = await planCompleteApi({
      dataId: form.value.id,
      delayType: form.value.delayType,
      delayDesc: form.value.delayDesc,
      startTime: form.value.runDate,
      // @ts-ignore
      nodeVos: ProcessInfo.value.processNodeList,
    })
    if (res.status) {
      ElMessage.success('已完成')
      _visible.value = false
      visibleExamineProcess.value = false
      emit('refresh')
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const save = () => {
  console.log('save')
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

  &.classify-dialog-mobile {
    .right-container {
      padding: 10px 20px !important;

      .right-footer {
        button {
          width: auto !important;
          font-size: 12px !important;
          padding: 5px 11px !important;
          height: 28px !important;
        }
      }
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

:deep(.el-form-item__label) {
  padding-bottom: 0px !important;
}
</style>

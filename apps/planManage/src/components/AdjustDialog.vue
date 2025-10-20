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
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            调整
            <span v-if="form?.planContent">
              【{{ form?.planContent || '' }}】
            </span>
          </div>
        </div>
      </template>
      <div
        class="show-scrollbar mt-[12px] h-[calc(100%-20px)] overflow-y-auto"
        ref="container"
      >
        <div class="flex items-center justify-between">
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
              v-if="!appStore.isMobile"
              v-model="form.description"
              showType="dialog"
              prop="description"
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
                :system-id="appStore.systemId"
                v-model="form.description"
              />
            </CustomFormItem>

            <CustomFormItem
              v-if="appStore.isMobile"
              v-model="form.description"
              showType="dialog"
              prop="description"
              form-type="input"
              type="textarea"
              label-position="top"
              :autosize="{ minRows: 1, maxRows: 12 }"
              label="详细原因说明"
              placeholder="详细原因说明"
              :inputFullWidth="true"
              required
            />

            <template
              v-for="item in ProcessInfo.processNodeList"
              :key="item.id"
            >
              <CustomFormItem
                v-model="form.description"
                showType="dialog"
                prop="approveId"
                form-type=""
                :label="item.nodeName"
                :options="Base.userSelect"
                :placeholder="`请选择${item.nodeName}`"
                :user-nickname-map="Base.userNicknameMap"
                :isMobile="appStore.isMobile"
                label-position="top"
                v-if="
                  item.nodeType == NodeType.APPROVER_SINGLE ||
                  item.nodeType == NodeType.APPROVER_MULTIPLE
                "
                :rules="
                  item.required
                    ? [
                        {
                          required: true,
                          message: '请选择',
                          validator: getValidator(item),
                        },
                      ]
                    : []
                "
                required
                :inputFullWidth="true"
              >
                <UserSelectSearch
                  v-model="item.userId"
                  :options="Base.userSelect"
                  :user-dialog-title="item.nodeName"
                  :Base="Base"
                  :isMobile="appStore.isMobile"
                  :inputFull="true"
                  :left-border-radius="true"
                />
              </CustomFormItem>
            </template>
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
import { planAdjustApi } from '@planManage/api/contract'
import { getProcessNodeApi } from '@planManage/api/contract'
import { GetTemplateConfigRES } from '@planManage/api/contract/types'
import { NodeType } from '@planManage/enums/index'
import { useUserStore } from '@planManage/store'
import { useAppStore, useBaseStore, useThemeStore } from '@planManage/store'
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
  UserSelectSearch,
  Vditor,
} from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const themeStore = useThemeStore()
const appStore = useAppStore()
const Base = useBaseStore()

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
      planContent: '',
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
  planContent: '',
})

const rules = ref({
  startDate: [
    { required: true, message: '请选择调整开始时间', trigger: 'blur' },
  ],
  endDate: [{ required: true, message: '请选择调整完成时间', trigger: 'blur' }],
  description: [{ required: true, message: '请输入备注', trigger: 'blur' }],
})

const ProcessInfo = ref<any>({
  processNodeList: [],
})

const visibleExamineProcess = ref(false)
const getProcessNode = async () => {
  const res = await getProcessNodeApi({
    templateType: '3',
    systemId: appStore.systemId,
    subTemplateType: `3${props.planType}3`,
  })

  // @ts-ignore
  ProcessInfo.value.processNodeList = res.info.map((i) => {
    if (i.nodeType === 7) {
      // @ts-ignore
      const user = Base.userMap[form.value[i.applyKey]]
      i.handleInfos = [
        // @ts-ignore
        {
          avatar: user.key,
          id: user.value,
          nickname: user.label,
          rootDeptId: user.key1,
        },
      ]
    }

    if (i.nodeType == NodeType.APPROVER_MULTIPLE) {
      return {
        ...i,
        userId: i.handleInfos.map((i: any) => i.id),
      }
    }

    return {
      ...i,
      userId: i.handleInfos[0].id,
    }
  })
}

const getValidator = (item: GetTemplateConfigRES) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (
      (Array.isArray(item.userId) && item.userId?.length) ||
      (!Array.isArray(item.userId) && item.userId)
    ) {
      callback()
    } else {
      callback(new Error('请选择'))
    }
  }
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
      ProcessInfo.value.processNodeList = ProcessInfo.value.processNodeList.map(
        (i: any) => {
          if (Array.isArray(i.userId)) {
            return {
              ...i,
              handleInfos: i.userId
                .map((i: any) => {
                  return Base.userMap[i]
                })
                .map((i: any) => ({
                  ...i,
                  id: i.value,
                })),
            }
          }

          return {
            ...i,
            handleInfos: [Base.userMap[i.userId]].map((i) => ({
              ...i,
              id: i.value,
            })),
          }
        }
      )

      visibleExamineProcess.value = true
    }
  })
}

onMounted(() => {
  eventbus.$on('showAdjustDialog', (row: any) => {
    _visible.value = true
    form.value = {
      ...row,
    }
    setTimeout(() => {
      getProcessNode()
    }, 30)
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

.show-scrollbar {
  padding-right: 8px;
  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 8px;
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

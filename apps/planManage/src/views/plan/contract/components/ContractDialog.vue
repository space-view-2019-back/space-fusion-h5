<template>
  <div class="relative">
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      showCloseType="danger"
      destroy-on-close
      :close-on-press-escape="detailsType !== 'details' || !isMobile"
      :isShowRightClose="
        (detailsType !== 'details' || !isMobile) && showType != 'h5'
      "
      :showCloseBtn="
        Boolean(form.id) &&
        form.processStatus != ProcessStatus.IN_PROGRESS &&
        showType != 'h5' &&
        !isMobile &&
        detailsType !== 'details'
      "
      :customClass="customClass"
      closeBtnText="删除"
      @confirm="showExamineProcess"
      :showSubmitBtn="detailsType !== 'details'"
      :submit-text="disabled ? '关闭' : '保存提交'"
      :closeBtn="() => deletePlan(form as any, planType)"
    >
      <template #right-header>
        <div class="flex-1">
          <div
            class="text-xl font-bold text-(--text-primary)"
            :style="{
              fontSize: isMobile ? '16px' : '18px',
            }"
          >
            {{ title }}
          </div>
        </div>
      </template>
      <div
        class="mx-auto h-[calc(100%-20px)]"
        ref="container"
        :class="[loadLoading ? 'use-vxe-loading' : '']"
        :style="{
          width: dialogWidth,
        }"
      >
        <div
          class="flex h-full flex-wrap justify-between"
          :style="{
            marginTop: isMobile ? '0' : '12px',
          }"
        >
          <!-- 合同信息 -->
          <div
            class="w-full"
            :class="{
              'h-full !w-1/2 overflow-y-auto':
                detailsType == 'details' && !isMobile,
            }"
          >
            <slot
              name="contract-form"
              :form="form"
              :templateList="templateList"
              :isMobile="isMobile"
              :disabled="detailsType === 'details' && !isEdit"
              :contractFormRef="contractFormRef"
              :detailsType="detailsType"
              :isEdit="isEdit"
            >
              <component
                :is="formComponent"
                :form="form"
                :templateList="templateList"
                :isMobile="isMobile"
                :disabled="(detailsType === 'details' && !isEdit) || disabled"
                :detailsType="detailsType"
                ref="contractFormRef"
                class="flex-1"
                :class="{ '!w-[100%] !min-w-[100%]': isMobile }"
                :style="{
                  marginRight:
                    isMobile || detailsType != 'details' ? '0' : '50px',
                  minWidth: isMobile ? '100%' : '500px',
                }"
              />
            </slot>
          </div>

          <div
            class="flex-1"
            :class="{ '!w-[100%] !min-w-[100%]': isMobile }"
            :style="{
              marginRight: isMobile ? '0' : '50px',
              minWidth: isMobile ? '100%' : '300px',
            }"
            v-if="detailsType == 'details'"
          >
            <ExamineProcess
              :processInfo="processInfo"
              :templateList="processInfo.processNodeList"
              :visible="visibleExamineProcess"
              @cancel="visibleExamineProcess = false"
              @confirm="handleSubmit"
              @ding="handleDing"
              class="dialog-examine-process"
              :isMobile="appStore.isMobile"
              :user="userStore"
              :showFrom="false"
              :show-btn="false"
            />

            <div id="examine" v-if="processInfo.nodeId && agreeType">
              <div class="form-value mb-[10px] items-center">
                <span
                  :style="{
                    color: '#f04631',
                  }"
                  v-if="agreeType == ProcessStatus.REJECTED"
                >
                  拒绝
                </span>
                <span
                  :style="{
                    color: '#34e000',
                  }"
                  v-if="agreeType == ProcessStatus.COMPLETED"
                >
                  同意
                </span>
                审批意见
              </div>
              <Input
                v-model="applyText"
                type="textarea"
                placeholder="请输入审批意见"
                :autosize="{ minRows: 4, maxRows: 12 }"
              />
            </div>
          </div>
        </div>
      </div>

      <Examine
        class="ExamineProcess"
        :processInfo="processInfo"
        :isMobile="appStore.isMobile"
        :user="userStore"
        :showType="showType"
        :isShowUpdateBtn="false"
        @clear="handleClear"
        @close="handleClose"
        @apply-node="handleApplyNode"
        @update="handleUpdate"
        @save="handleSave"
        @change-agree-type="handleChangeAgreeType"
      />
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
          :templateList="templateList"
          :visible="visibleExamineProcess"
          @cancel="visibleExamineProcess = false"
          @confirm="handleSubmit"
          class="dialog-examine-process"
          :isMobile="appStore.isMobile"
          :user="userStore"
          :class="[loading ? 'use-vxe-loading' : '']"
        />
      </div>
    </Dialog>

    <ConfirmDialog
      v-if="form.id"
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除吗？`"
      :confirm-type="`danger`"
      :loading="deleteLoading"
      @confirm="deleteConfirm"
      :width="appStore.isMobile ? '90%' : '30%'"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { deptRootListApi } from '@common/api/sat-basic/dept'
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { applyNodeApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { sendDingApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { cancelProcessApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { ProcessStatus } from '@oa/views/documentManage/enum'
import {
  getModelListApi,
  getProcessNodeApi,
  saveInfoApi,
} from '@planManage/api/contract'
import { SaveInfoApiData } from '@planManage/api/contract/types'
import { ProcessTypeMap } from '@planManage/enums'
import { PlanType } from '@planManage/enums/index'
import { useAppStore, useBaseStore, useUserStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'
import { useDeletePlan } from '@planManage/views/plan/hooks/index'
import { useElementSize } from '@vueuse/core'

import type { Component } from 'vue'
import { computed, defineEmits, defineExpose, onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox, FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  ConfirmDialog,
  CustomFormItem,
  Dialog,
  Examine,
  ExamineProcess,
  Form,
  Input,
} from '@monorepo/ui'

import ContractForm from './ContractForm.vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
    showType: string
    user?: {
      userInfo?: {
        userId: string
      }
      userNicknameMap?: Record<string, string>
    }
    formComponent: Component
    planType: '1' | '2' | '3' | '4' | '5'
  }>(),
  {}
)

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const appStore = useAppStore()
const userStore = computed(() => {
  if (props.user) {
    return props.user
  }
  return useUserStore()
})

const isMobile = computed(() => appStore.isMobile)
const detailsType = ref<'edit' | 'add' | 'details'>('details')

const dialogWidth = computed(() => {
  if (isMobile.value) {
    return '100%'
  }
  if (detailsType.value == 'details') {
    return '100%'
  }

  return '930px'
})

const planTypeMap = {
  1: '合同计划',
  2: '年度计划',
  3: '月度计划',
  4: '宇航能力建设计划',
  5: '部门计划专用',
  6: '个人计划',
}

const title = computed(() => {
  if (detailsType.value === 'details' && isMobile.value) {
    return (
      `【${ProcessTypeMap[form.value.processType as keyof typeof ProcessTypeMap]}】` +
      planTypeMap[props.planType]
    )
  }

  if (detailsType.value == 'add') {
    return '新增' + planTypeMap[props.planType]
  }

  if (detailsType.value == 'edit') {
    return '编辑' + planTypeMap[props.planType]
  }

  return planTypeMap[props.planType]
})

const form = ref<SaveInfoApiData>({
  id: '',
  planType: PlanType[(Number(props.planType) - 1) as keyof typeof PlanType], // 合同节点
  planContent: '',
  startDate: '',
  endDate: '',
  responsiblePersonId: '',
  responsibleDepartmentId: '',
  completionApproveId: '',
  parentId: '',
  modelId: '',
  completionFormat: '',
  developmentStage: '',
  inputConditions: '',
  projectInfo: '',
  planLabel: '',
  planLevel: '',
  nodeVos: [],
  processType: '',
  processStatus: '',
  devGroup: '',
})

const resetForm = () => {
  form.value = {
    id: '',
    planType: PlanType[(Number(props.planType) - 1) as keyof typeof PlanType], // 合同节点
    planContent: '',
    startDate: '',
    endDate: '',
    responsiblePersonId: '',
    responsibleDepartmentId: '',
    completionApproveId: '',
    parentId: '',
    modelId: '',
    completionFormat: '',
    developmentStage: '',
    inputConditions: '',
    projectInfo: '',
    planLabel: '',
    planLevel: '',
    nodeVos: [],
    processType: '',
    processStatus: '',
    devGroup: '',
  }
}

const Base = useBaseStore()

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'apply-node-success'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (newVal) {
    getProcessNode()
  } else {
    setTimeout(() => {
      resetForm()
      templateList.value = []
      processInfo.value = { nodeId: '' }
      isEdit.value = false
      visibleExamineProcess.value = false
      applyText.value = ''
      agreeType.value = null
      loading.value = false
      detailsType.value = 'add'
      disabled.value = false
    }, 30)
  }
})

const templateList = ref<any[]>([])
const getProcessNode = async () => {
  const res = await getProcessNodeApi({
    templateType: '3',
    systemId: appStore.systemId,
    subTemplateType: `3${props.planType}${detailsType.value == 'add' ? '1' : '2'}`,
  })
  // @ts-ignore

  res.info.forEach((item) => {
    if (item.nodeType === 7) {
      // @ts-ignore
      const user = Base.userMap[form.value[item.applyKey]]

      if (user) {
        item.handleInfos = [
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
  })

  templateList.value = res.info as unknown as any[]
}

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const processInfo = ref<any>({ nodeId: '' })
const loadLoading = ref(props.showType === 'h5')

const disabled = ref(false)

onMounted(() => {
  eventbus.$on('showContractDialog', () => {
    detailsType.value = 'add'
    resetForm()
    _visible.value = true
  })

  // 审批专用
  eventbus.$on('showExamineProcess', (data: any) => {
    setEventInfo(data)
  })

  // 详情 | 编辑
  eventbus.$on('showInfoDialog', (data: any) => {
    detailsType.value = 'edit'
    disabled.value = data.disabled
    form.value = { ...data }

    _visible.value = true
  })
})

const setEventInfo = (data: any) => {
  detailsType.value = 'details'
  form.value = data.obj
  form.value.processStatus = data.processStatus
  processInfo.value = data
  templateList.value = data.processNodeList
  _visible.value = true
}

const visibleExamineProcess = ref(false)

const formRef = ref<FormInstance>()
const loading = ref(false)
const applyText = ref('')
const handleSubmit = async () => {
  loading.value = true
  try {
    const query = {
      ...form.value,
      nodeVos: templateList.value,
    }

    if (!form.value.id) {
      delete query.id
    }

    const res = await saveInfoApi(query)
    if (res.status) {
      ElMessage.success('保存成功')
      _visible.value = false
      visibleExamineProcess.value = false
      contractFormRef.value?.formRef?.resetFields()
      eventbus.$emit('refreshModelList')
      emit('apply-node-success')
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const contractFormRef = ref<InstanceType<typeof ContractForm>>()
const showExamineProcess = () => {
  contractFormRef.value?.formRef?.validate(async (valid: any) => {
    if (valid) {
      if (disabled.value) {
        _visible.value = false
        return
      }

      if (detailsType.value == 'add') {
        templateList.value.forEach((item) => {
          if (item.nodeType == 7 && item.applyKey == 'addApproveId') {
            // @ts-ignore
            if (form.value[item.applyKey]) {
              // @ts-ignore
              const user = Base.userMap[form.value[item.applyKey]]
              if (user) {
                item.handleInfos = [
                  {
                    avatar: user.key,
                    id: user.value,
                    nickname: user.label,
                    rootDeptId: user.key1,
                  },
                ]
              }
            } else {
              item.handleInfos = []
            }
          }
        })
      }

      visibleExamineProcess.value = true
    }
  })
}

// 撤销
const handleClear = () => {
  ElMessageBox.confirm('', '确定要撤销吗？', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'error',
    buttonSize: 'small',
    confirmButtonClass:
      '!bg-(--color-error) !border-(--color-error) hover:!bg-[#b25252] hover:!border-(--color-error-9)',
  })
    .then(() => {
      handleCancelContractConfirm()
    })
    .catch(() => {})
}

// 审批
const handleApplyNode = async (agreeType: any) => {
  if (!userStore.value.userInfo?.userId) {
    return
  }
  loading.value = true
  try {
    const res = await applyNodeApi({
      nodeId: processInfo.value.nodeId,
      processStatus: agreeType,
      description: applyText.value,
      loginId: userStore.value.userInfo?.userId,
    })
    if (res.status) {
      ElMessage.success('审批成功')
      eventbus.$emit('refreshModelList')
      emit('apply-node-success')
      applyText.value = ''

      // 如果不是移动端则关闭弹窗
      if (!isMobile.value) {
        _visible.value = false
        visibleExamineProcess.value = false
      }
    } else {
      ElMessage.error(res.msg)
    }
  } catch (error) {
    ElMessage.error('审批失败')
  } finally {
    loading.value = false
  }
}

// 打开编辑
const isEdit = ref(false)
const handleUpdate = () => {
  isEdit.value = true
}

// 保存
const handleSave = async () => {
  // 获取编辑流程
  const res = await getProcessNodeApi({
    templateType: '3',
    systemId: appStore.systemId,
    subTemplateType: `3${props.planType}2`,
  })

  // @ts-ignore
  res.info.forEach((item: any) => {
    if (item.nodeType === 7) {
      // @ts-ignore
      const user = Base.userMap[form.value[item.applyKey]]
      item.handleInfos = [
        // @ts-ignore
        {
          avatar: user.key,
          id: user.value,
          nickname: user.label,
          rootDeptId: user.key1,
        },
      ]
    }
  })

  templateList.value = res.info as unknown as any[]
  visibleExamineProcess.value = true
}

const confirmDialogVisible = ref(false)
const confirmDialogLoading = ref(false)
const handleCancelContractConfirm = async () => {
  confirmDialogVisible.value = false
  const res = await cancelProcessApi(processInfo.value.processId as string)
  if (res.status) {
    ElMessage.success('撤销成功!')
    // 如果不是移动端则关闭弹窗
    if (!isMobile.value) {
      _visible.value = false
      visibleExamineProcess.value = false
      confirmDialogVisible.value = false
    }
    resetForm()
    eventbus.$emit('refreshModelList')
    emit('apply-node-success')
  }
}

const agreeType = ref(null)
const handleChangeAgreeType = (_agreeType: any) => {
  agreeType.value = _agreeType
}

const handleDing = async (node: any) => {
  let nodeId = ''
  if (node.handleInfos) {
    nodeId = node.handleInfos[0].nodeId
  } else {
    nodeId = node.nodeId
  }
  const res = await sendDingApi(nodeId)
  if (res.status) {
    ElMessage.success('已发送钉钉通知')
  } else {
    ElMessage.error(res.msg)
  }
}

const useGetOptions = () => {
  /**
   * 获取用户下拉列表
   */
  const userSelectList = async () => {
    if (Base.userSelect.length) {
      return
    }

    const res = await getUserSelectList()
    if (res.status) {
      Base.setUserSelect(res.info)
    }
  }

  /**
   * 获取型号列表
   */
  const getModelList = async () => {
    const res = await getModelListApi()
    if (res.status) {
      Base.setModelList(res.info)
    }
  }

  /**
   * 获取责任部门列表
   */
  const getDeptList = async () => {
    if (Base.deptList.length) {
      return
    }

    const res = await deptRootListApi()
    if (res.status) {
      Base.setDeptList(res.info)
    }
  }

  getDeptList()
  userSelectList()
  getModelList()
  setTimeout(() => {
    loadLoading.value = false
  }, 1000)
}

const handleClose = () => {
  _visible.value = false
}

const customClass = computed(() => {
  let className = isMobile.value
    ? 'classify-dialog mobile-dialog'
    : 'classify-dialog custom-dialog'

  if (detailsType.value === 'details' && isMobile.value) {
    className += ' hide-header'
  }

  if (disabled.value) {
    className += ' disabled-dialog '
  }

  if (detailsType.value === 'add') {
    className += ' add-dialog'
  }

  if (
    form.value.processStatus == ProcessStatus.COMPLETED &&
    props.showType != 'h5' &&
    Boolean(form.value.id)
  ) {
    className += ' space-between'
  }

  return className
})

const {
  deleteDialogVisible,
  deleteData,
  deleteLoading,
  deletePlan,
  deleteConfirm,
  // @ts-ignore
} = useDeletePlan(props.planType, () => {
  _visible.value = false
  emit('apply-node-success')
})

onMounted(() => {
  useGetOptions()
})

defineExpose({
  setEventInfo,
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .timeline-container {
    max-height: calc(100% - 20px) !important;
  }

  &.mobile-dialog {
    .right-container {
      padding: 10px !important;
    }

    .timeline-container {
      max-height: none !important;
    }
  }

  &.hide-header {
    .right-header {
      padding: 0 !important;
      line-height: 20px;
      padding-left: 12px !important;
    }
  }

  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    justify-content: space-between !important;
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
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

:deep(.el-form-item__content) {
  & > div {
    width: 100%;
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

:deep(.el-dialog) {
  .dialog-examine-process {
    padding-left: 20px !important;
  }
}

.ExamineProcess {
  position: absolute;
  right: 20px;
  bottom: 20px;
  left: 20px;
}
</style>

<style lang="scss">
#app {
  .custom-dialog {
    &.space-between {
      .right-footer {
        justify-content: space-between;
      }
    }

    &.add-dialog {
      .right-footer {
        justify-content: flex-end !important;
      }
    }

    &.disabled-dialog {
      .el-button {
        color: var(--text-primary) !important;
        background-color: var(--fill-light) !important;
        &:hover {
          color: var(--text-primary) !important;
          background-color: var(--fill-light) !important;
        }
      }
    }
    &.mobile-dialog {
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

  .right-footer {
    display: flex;

    .el-button {
      width: 129px;
      background-color: var(--primary-color) !important;
      color: #fff !important;
      &:hover {
        color: #fff !important;
        background-color: #79bbff !important;
      }
      &.el-button--danger {
        background-color: #f56c6c !important;
        color: #fff !important;
        &:hover {
          color: #fff !important;
          background-color: #f89898 !important;
        }
      }
    }
  }
}
</style>

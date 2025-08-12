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
      :customClass="customClass"
      @confirm="showExamineProcess"
      :showSubmitBtn="detailsType !== 'details'"
      :submit-text="disabled ? '关闭' : '保存提交'"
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
        :class="[loadLoading ? 'use-vxe-loading' : '', `w-[${dialogWidth}]`]"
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
              <FormComponent
                :form="form"
                :templateList="templateList"
                :isMobile="isMobile"
                :disabled="(detailsType === 'details' && !isEdit) || disabled"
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
              minWidth: isMobile ? '100%' : '500px',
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
              :User="userStore"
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
        class="absolute right-[20px] bottom-[20px] left-[20px]"
        :processInfo="processInfo"
        :isMobile="appStore.isMobile"
        :User="userStore"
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
          :User="userStore"
          :class="[loading ? 'use-vxe-loading' : '']"
        />
      </div>
    </Dialog>

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :title="`确定取消吗？`"
      :confirm-text="`确定`"
      :confirm-type="`danger`"
      :loading="confirmDialogLoading"
      @confirm="handleCancelContractConfirm"
      :width="appStore.isMobile ? '90%' : '30%'"
    />
  </div>
</template>

<script setup lang="ts">
import { applyNodeApi } from '@oa/api/oa-official-manage/documentManage'
import { sendDingApi } from '@oa/api/oa-official-manage/documentManage'
import { cancelProcessApi } from '@oa/api/oa-official-manage/documentManage'
import { ProcessStatus } from '@oa/views/documentManage/enum'
import {
  getModelListApi,
  getProcessNodeApi,
  saveInfoApi,
} from '@planManage/api/contract'
import {
  GetTemplateConfigRES,
  SaveInfoApiData,
} from '@planManage/api/contract/types'
import { deptRootListApi } from '@planManage/api/sat-basic/dept'
import { getUserSelectList } from '@planManage/api/sat-basic/UserModel'
import { ProcessTypeMap } from '@planManage/enums'
import { PlanType } from '@planManage/enums/index'
import { useAppStore } from '@planManage/store/modules/app'
import { useBaseStore } from '@planManage/store/modules/baseManage'
import { useUserStore } from '@planManage/store/modules/user'
import eventbus from '@planManage/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  defineExpose,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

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
    User?: {
      userInfo?: {
        userId: string
      }
      userNicknameMap?: Record<string, string>
    }
    FormComponent: {
      formRef: FormInstance
    }
    planType: '1' | '2' | '3' | '4' | '5'
  }>(),
  {}
)

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const appStore = useAppStore()
const userStore = computed(() => {
  if (props.User) {
    return props.User
  }
  return useUserStore()
})

const isMobile = computed(() => appStore.isMobile)
const detailsType = ref<'edit' | 'add' | 'details'>('details')

const dialogWidth = computed(() => {
  if (isMobile.value) {
    return '100%'
  }

  return '930px'
})

const planTypeMap = {
  1: '合同基本信息',
  2: '年度计划',
  3: '月度计划',
  4: '宇航能力建设计划',
  5: '部门管理专用',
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
  }
})

const templateList = ref<any[]>([])
const getProcessNode = async () => {
  const res = await getProcessNodeApi({
    templateType: '3',
    systemId: appStore.systemId,
    subTemplateType: `3${props.planType}1`,
  })
  templateList.value = res.info as any[]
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
    console.log(form.value, 'form.value')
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
      visibleExamineProcess.value = true
    }
  })
}

// 撤销
const handleClear = () => {
  confirmDialogVisible.value = true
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
      description: '',
      loginId: userStore.value.userInfo?.userId,
    })
    if (res.status) {
      ElMessage.success('审批成功')
      eventbus.$emit('refreshModelList')
      emit('apply-node-success')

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
  console.log('handleUpdate')
  isEdit.value = true
}

// 保存
const handleSave = async () => {
  console.log('handleSave')
  // handleSubmit()
  // 获取编辑流程
  const res = await getProcessNodeApi({
    templateType: '3',
    systemId: appStore.systemId,
    subTemplateType: `3${props.planType}2`,
  })
  templateList.value = res.info as any[]
  visibleExamineProcess.value = true
}

const confirmDialogVisible = ref(false)
const confirmDialogLoading = ref(false)
const handleCancelContractConfirm = async () => {
  confirmDialogVisible.value = false
  const res = await cancelProcessApi(processInfo.value.processId as string)
  if (res.status) {
    ElMessage.success('取消合同成功')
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
    if (Base.modelList.length) {
      return
    }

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
    : 'custom-dialog'

  if (detailsType.value === 'details' && isMobile.value) {
    className += ' hide-header'
  }

  return className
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
  &.mobile-dialog {
    .right-container {
      padding: 10px !important;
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
</style>

<style lang="scss">
#app {
  .custom-dialog {
    &.space-between {
      .right-footer {
        justify-content: space-between;
      }
    }
  }
  .right-footer {
    display: flex;

    .el-button {
      &:hover {
        background-color: #3375b9 !important;
      }
      &.el-button--danger {
        &:hover {
          background-color: #b25252 !important;
        }
      }
    }
  }
}
</style>

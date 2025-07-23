<template>
  <div class="relative">
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="detailsType !== 'details'"
      :isFullScreen="detailsType === 'details'"
      destroy-on-close
      :close-on-press-escape="detailsType !== 'details' || !isMobile"
      :isShowRightClose="
        (detailsType !== 'details' || !isMobile) && showType != 'h5'
      "
      :customClass="
        isMobile ? 'classify-dialog mobile-dialog' : 'custom-dialog'
      "
      @confirm="showExamineProcess"
      :showSubmitBtn="detailsType !== 'details'"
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
        class="mt-[12px] h-[calc(100%-20px)]"
        ref="container"
        :class="[loadLoading ? 'use-vxe-loading' : '']"
      >
        <div class="flex items-center justify-between"></div>

        <div
          class="flex flex-wrap justify-between"
          :style="{
            marginTop: isMobile ? '0' : '12px',
          }"
        >
          <!-- 合同信息 -->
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
              :disabled="detailsType === 'details' && !isEdit"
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
          <!-- 年度计划 -->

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
              :templateList="templateList"
              :visible="visibleExamineProcess"
              @cancel="visibleExamineProcess = false"
              @confirm="handleSubmit"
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
        @clear="handleClear"
        @applyNode="handleApplyNode"
        @update="handleUpdate"
        @save="handleSave"
        @changeAgreeType="handleChangeAgreeType"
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
        />
      </div>
    </Dialog>

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :title="`确定取消合同吗？`"
      :confirm-text="`确定`"
      :confirm-type="`danger`"
      :loading="confirmDialogLoading"
      @confirm="handleCancelContractConfirm"
      :width="appStore.isMobile ? '90%' : '30%'"
    />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { applyNodeApi } from '@oa/api/oa-official-manage/documentManage'
import { cancelMeetingApi } from '@oa/api/oa-official-manage/managementMeetings'
import { ProcessStatus } from '@oa/views/documentManage/enum'
import { getProcessNodeApi, saveInfoApi } from '@planManage/api/contract'
import { getModelListApi } from '@planManage/api/contract'
import {
  GetTemplateConfigRES,
  SaveInfoApiData,
} from '@planManage/api/contract/types'
import { deptListApi } from '@planManage/api/sat-basic/dept'
import {
  getUserListAllApi,
  getUserSelectList,
} from '@planManage/api/sat-basic/UserModel'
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

import { ElLoading } from 'element-plus'
import { ElMessage, FormInstance } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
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

import { TemplateTypeQuery } from '@/api/contract/types'

import { PlanType } from '../../enum'
// import ExamineProcess from '@/components/ExamineProcess.vue'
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

const planTypeMap = {
  1: '合同基本信息',
  2: '年度计划',
  3: '月度计划',
  4: '宇航能力建设计划',
  5: '部门管理专用',
}

const title = computed(() => {
  if (detailsType.value === 'details') {
    return ''
  }

  return detailsType.value === 'edit'
    ? '编辑' + planTypeMap[props.planType]
    : '新增' + planTypeMap[props.planType]
})

const form = ref<SaveInfoApiData>({
  id: '',
  planType: PlanType[0], // 合同节点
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
})

const resetForm = () => {
  form.value = {
    id: '',
    planType: PlanType[0], // 合同节点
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
const getValidator = (item: GetTemplateConfigRES) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (Array.isArray(item.leader) && item.leader?.length) {
      callback()
    } else {
      callback(new Error('请选择'))
    }
  }
}

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const processInfo = ref<any>({ nodeId: '' })
const loadLoading = ref(props.showType === 'h5')
onMounted(() => {
  eventbus.$on('showContractDialog', () => {
    detailsType.value = 'add'
    _visible.value = true
  })

  eventbus.$on('showExamineProcess', (data: any) => {
    setEventInfo(data)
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
      // @ts-ignore
      responsibleDepartmentId:
        // @ts-ignore
        form.value.responsibleDepartmentId[
          // @ts-ignore
          form.value.responsibleDepartmentId.length - 1
        ],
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
      visibleExamineProcess.value = true
    }
  })
}

// 撤销
const handleClear = () => {
  console.log('handleClear')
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
  const res = await cancelMeetingApi(form.value.id as string)
  if (res.status) {
    ElMessage.success('取消合同成功')
    _visible.value = false
    confirmDialogVisible.value = false
    resetForm()
    eventbus.$emit('refreshModelList')
    emit('apply-node-success')
  }
}

const agreeType = ref(null)
const handleChangeAgreeType = (_agreeType: any) => {
  agreeType.value = _agreeType
}

const useGetOptions = () => {
  /**
   * 获取用户下拉列表
   */
  const userSelectList = async () => {
    const res = await getUserSelectList()
    if (res.status) {
      Base.setUserSelect(res.info)
    }
  }

  /**
   * 获取部门列表
   */
  const getDeptList = async () => {
    const res = await deptListApi()
    if (res.status) {
      Base.setDeptList(res.info)
    }
  }

  const getUserListAll = async () => {
    try {
      const res = await getUserListAllApi()
      console.log(res, 'res getUserListAllApi')
      if (res.status) {
        // @ts-ignore
        Base.setUserListAll(res.info)
      }
    } catch (error) {
      console.log(error, 'error')
    }
  }

  const getModelList = async () => {
    const res = await getModelListApi()
    if (res.status) {
      Base.setModelList(res.info)
    }
  }

  userSelectList()
  getDeptList()
  getModelList()
  setTimeout(() => {
    loadLoading.value = false
  }, 1000)
}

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
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    // button {
    //   margin-right: 0 !important;
    // }
  }
  .right-container {
    padding: 30px;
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

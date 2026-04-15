<template>
  <div
    class="treat-info h5-document-manage h-full w-full overflow-y-auto bg-(--bg-page) text-(--text-primary)"
  >
    <div class="h-full overflow-y-auto" v-if="isLogin && processInfo">
      <component
        :is="currentComponent"
        v-if="templateType !== -1"
        v-model:visible="visible"
        :showType="isPublicManage ? '' : 'h5'"
        :processInfo="processInfo"
        :nodeId="nodeId"
        :showExamine="showExamine"
        :User="userStore"
        @preview="handlePreview"
        @apply-node-success="handleApplyNodeSuccess"
        @apply-node="handleApplyNodeSuccess"
        @on-before-mount="openConferenceDetails"
        confirmDialogWidth="90%"
        :planType="planType"
        :formComponent="planTypeComponent"
        ref="currentComponentRef"
      />
    </div>
    <div
      v-else
      :class="[{ 'use-vxe-loading': !isLogin }]"
      class="h-full w-full"
    ></div>

    <Preview v-model:visible="previewVisible" :previewData="previewData" />
  </div>
</template>

<script lang="ts" setup>
import * as DD from 'dingtalk-jsapi'
// 钉钉登录
import { dingSnsAuthApi } from '@common/api/sat-basic/ding'
// 缓存枚举
import { TOKEN_KEY } from '@common/enums/CacheEnum'
// 获取详情
import { getSendDetailApi } from '@oa/api/space-cloud-office-platform/documentManage'
// 获取会议详情
import { getMeetingDetailApi } from '@oa/api/space-cloud-office-platform/managementMeetings'
// 获取详情返回类型
import type { getSendDetailRES } from '@oa/api/space-cloud-office-platform/types/documentManageModel'
// 用户store
import { useUserStore } from '@oa/store'
// 事件总线
import eventbus from '@oa/utils/eventbus'
// 预览
import Preview from '@oa/views/documentManage/components/Preview.vue'
// 计划枚举
import { PlanTypeNode } from '@planManage/enums/index'
// 宇航能力建设计划
import CapacityConstructForm from '@planManage/views/plan/capacityConstruct/components/CapacityConstructForm.vue'
import ContractDialog from '@planManage/views/plan/contract/components/ContractDialog.vue'
// 合同计划
import ContractForm from '@planManage/views/plan/contract/components/ContractForm.vue'
// 部门管理专用计划
import DepartmentForm from '@planManage/views/plan/department/components/DepartmentForm.vue'
// 月度计划
import MonthlyForm from '@planManage/views/plan/monthly/components/MonthlyForm.vue'
// 年度计划
import YearForm from '@planManage/views/plan/year/components/YearForm.vue'

import {
  defineAsyncComponent,
  onBeforeMount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { saveToken } from '@monorepo/auth'

// 初始化
import { useInit } from './hooks/index'
// 调试功能
import { useDebug } from './hooks/useDebug'
// 调试样式
import './styles/debug.scss'

// 动态导入组件
const SendDocumentPreview = defineAsyncComponent(
  () => import('@oa/views/documentManage/components/SendDocumentPreview.vue')
)
const ReadDocInfoPreview = defineAsyncComponent(
  // () => import('./components/ReadDocInfoPreview.vue')
  () => import('@oa/views/documentManage/components/ReadDocInfoPreview.vue')
)
const MeetingPreview = defineAsyncComponent(
  () =>
    import(
      '@oa/views/meetingSystem/conferenceManagement/components/ConferenceDetails.vue'
    )
)
const FlowNodePreview = defineAsyncComponent(
  () => import('@workFlow/views/flow/h5/index.vue')
)

const IncomePlanForm = defineAsyncComponent(
  () => import('@bizOps/views/planningTracking/h5/index.vue')
)

const ProjectForm = defineAsyncComponent(
  () => import('@bizOps/views/project/h5/index.vue')
)

const ReceivableSchemeForm = defineAsyncComponent(
  () => import('@bizOps/views/receivableScheme/h5/index.vue')
)

const BudgetReporting = defineAsyncComponent(
  () => import('@bizOps/views/projectBudget/budgetreporting/h5/index.vue')
)

const ApprovalDetailDialog = defineAsyncComponent(
  () => import('@oa/views/knowledgeBase/components/ApprovalDetailDialog.vue')
)

const props = defineProps({
  // 是否是在公共消息中使用
  isPublicManage: {
    type: Boolean,
    default: false,
  },
  processId: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close'])
const visible = ref(true)
watch(
  [() => visible.value],
  () => {
    if (!visible.value) {
      emit('close')
    }
  },
  {
    immediate: true,
  }
)

const { userSelectList, getMeetingDeviceConfig } = useInit()
const { showDebug } = useDebug()

// 使用shallowRef优化性能
const currentComponent = shallowRef()
const userStore = useUserStore()
const currentComponentRef = ref()

async function initDD() {
  //判断是不是通过钉钉内打开的应用
  if (DD.env.platform !== 'notInDingTalk') {
    //进行钉钉登录操作
    DD.ready(() => {
      //获取登录一次性凭证
      DD.runtime.permission
        .requestAuthCode({
          corpId: 'ding04fe3fbe9375715235c2f4657eb6378f', // 企业id
        })
        .then(async (ddRes) => {
          isLogin.value = true
          const res = await dingSnsAuthApi(ddRes.code)
          // @ts-ignore
          // localStorage.setItem(TOKEN_KEY, res.info)
          saveToken(res.info)
          await userStore.getUserInfo()
          // @ts-ignore
          handleApplyNodeSuccess()
        })
        .catch((err) => {
          alert(JSON.stringify(err))
        })
    })
  }
}

const init = () => {
  if (props.isPublicManage) {
    isLogin.value = true
    visible.value = true
    nodeId.value = props.processId
    handleDetail(props.processId)
    return
  }

  // 使用js 删除body伪元素
  const style = document.createElement('style')
  style.textContent = 'body::after { content: none !important; }'
  document.head.appendChild(style)

  // 禁止页面缩放
  document.addEventListener(
    'touchstart',
    function (event) {
      // 当触摸点超过1个时，你阻止了默认行为。
      // 只有在用户试图进行缩放（通常需要两个触摸点）或其他需要多点触控的操作时，才会阻止默认行为。单点触控的操作，如点击、滑动等，不会被影响。
      if (event.touches.length > 1) {
        event.preventDefault()
      }
    },
    { passive: false }
  )

  // setRem()
  var targetElement = document.head
  // 禁止用户缩放
  targetElement.innerHTML +=
    '<meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0;" name="viewport" />'
  // 监听屏幕尺寸变化
  window.addEventListener('resize', setRem)
  initDD()
}

onMounted(() => {
  init()
})

// 设置rem函数
const setRem = () => {
  const designWidth = 750 / 2
  // 获取屏幕宽度
  const screenWidth =
    document.documentElement.clientWidth || document.body.clientWidth
  // 设置html的根字体大小
  document.documentElement.style.fontSize = screenWidth / designWidth + 'px'
}

const isLogin = ref(false)

// 详情
const templateType = ref(-1)

// 模板类型组件映射 科研计划管理项目
const planTypeComponentMap = ref<Record<string, any>>({
  CONTRACT: ContractForm,
  ANNUAL: YearForm,
  MONTHLY: MonthlyForm,
  AEROSPACE: CapacityConstructForm,
  // CREATE: CreateForm,
  DEPARTMENT: DepartmentForm,
})

const planType = ref('1')
const planTypeComponent = ref(
  planTypeComponentMap.value[planTypeComponentMap.value['0']]
)

// @ts-ignore
const processInfo = ref<getSendDetailRES>({
  obj: {},
  processNodeList: [],
  processStatus: 0,
  templateType: 0,
} as getSendDetailRES)
const nodeId = ref('')
const showExamine = ref(true)
const details = ref()

const handleDetail = async (processId: string) => {
  const res = await getSendDetailApi(processId)
  /* 开发环境用于测试调试信息 */
  // if (import.meta.env.DEV) {
  //   showDebug(res)
  // }
  nodeId.value = processId
  if (res.status) {
    if (!res.info) {
      return
    }
    if (res.info.obj?.files) {
      if (typeof res.info.obj.files === 'string') {
        res.info.obj.files = JSON.parse(res.info.obj.files)
      }
    }
    // @ts-ignore
    res.info.department = res.info?.submitUser?.department
    processInfo.value = res.info
    templateType.value = res.info.templateType
    // 根据模板类型设置当前组件
    switch (templateType.value) {
      case 0:
        currentComponent.value = SendDocumentPreview
        break
      case 1:
        currentComponent.value = ReadDocInfoPreview
        break
      case 2: {
        currentComponent.value = MeetingPreview
        const res2 = await getMeetingDetailApi(res.info.obj.id)
        if (res2.status) {
          details.value = res2.info
          if (isOpenDetail.value) {
            openConferenceDetails()
          }
        }
        break
      }

      case 3: {
        // 弹窗
        currentComponent.value = ContractDialog
        // 设置Form组件
        planTypeComponent.value =
          planTypeComponentMap.value[res.info.obj.planType]

        planType.value =
          PlanTypeNode[res.info.obj.planType as keyof typeof PlanTypeNode]
        setTimeout(() => {
          currentComponentRef.value.setEventInfo(res.info)
        }, 1)
        break
      }
      /* 数字化看板 */
      case 4: {
        currentComponent.value = FlowNodePreview
        break
      }
      /* 收入计划 */
      case 5: {
        const subType = res.info.subType
        if (subType === 501) {
          currentComponent.value = IncomePlanForm
        } else if (subType === 502) {
          currentComponent.value = ProjectForm
        } else if (subType === 503) {
          currentComponent.value = ReceivableSchemeForm
        } else if (subType === 504) {
          currentComponent.value = BudgetReporting
        }

        break
      }

      /* 星云智库文件下载申请 */
      case 7: {
        currentComponent.value = ApprovalDetailDialog
        break
      }

      default:
        currentComponent.value = null
    }
  }
}

const isOpenDetail = ref(false)
const openConferenceDetails = async () => {
  isOpenDetail.value = true
  await userSelectList()
  await getMeetingDeviceConfig()
  if (!userStore.userInfo?.userId) {
    await userStore.getUserInfo()
  }

  let applyUserIds = details.value.bmeetingRoom?.applyUserIds
  if (applyUserIds) {
    applyUserIds = JSON.parse(applyUserIds)
  }

  eventbus.$emit('openConferenceDetails', {
    ...details.value.bmeeting,
    meetingRoomApplyUserIds: applyUserIds || [],
  })
}

const handleApplyNodeSuccess = () => {
  handleDetail(nodeId.value)
}

onBeforeMount(() => {
  localStorage.setItem(TOKEN_KEY, '')
  const route = useRoute()
  const params = route.params
  nodeId.value = params.processId as string

  if (params.sysId == '0') {
    showExamine.value = false
  } else {
    showExamine.value = true
  }
})

// 预览
const previewVisible = ref(false)
const previewData = ref('') // 预览数据 URL
const handlePreview = (row: any) => {
  previewData.value = row
  previewVisible.value = true
}
</script>

<style lang="scss" scoped>
.treat-info {
  font-size: 12px;
}
.h5-document-manage {
  padding: 10px;

  :deep(.header-status) {
    .label {
      font-size: 12px;
    }

    .value {
      font-size: 12px;
    }
  }
}
</style>

<style lang="scss">
.treat-info {
  .grecaptcha-badge {
    display: none !important;
  }

  .el-button {
    height: 20px !important;
    padding: 2px 12px !important;
    line-height: 10px !important;

    span {
      font-size: 10px !important;
      line-height: 10px !important;
    }
  }

  .h5-document-manage {
    padding: 10px;

    .header-status {
      height: 80px !important;

      .value,
      .label {
        height: 40px !important;
        font-size: 12px;
        line-height: 40px !important;
      }
    }

    .form-item {
      min-height: 60px !important;
    }

    .treat-info-container {
      .info-title {
        font-size: 18px !important;
      }
    }

    .form-label {
      font-size: 14px !important;
    }

    .form-value {
      font-size: 10px !important;
      line-height: 18px;
      word-break: break-all;
      word-wrap: break-word;
      white-space: pre-wrap;
    }

    .form-text {
      font-size: 10px !important;
    }

    .header-title {
      font-size: 14px !important;
    }

    .info-title {
      height: 80px !important;
      line-height: 80px !important;
    }
  }

  .el-drawer__header {
    font-size: 20px;

    .el-drawer__title {
      word-break: break-all;
      word-wrap: break-word;
      white-space: pre-wrap;
    }
  }

  .form-label-info {
    font-size: 10px !important;
    line-height: 10px !important;
  }

  .gap-4 {
    gap: 4px !important;
  }

  .gap-2 {
    gap: 2px !important;
  }
  .avatar-name-big {
    font-size: 12px !important;
  }

  .avatar-name-small {
    font-size: 10px !important;
  }

  .el-dialog__title {
    font-size: 12px;
  }

  .el-message {
    width: 90%;
    .el-icon {
      font-size: 12px;
      width: 10px !important;
      height: 10px !important;
    }
  }
}
</style>

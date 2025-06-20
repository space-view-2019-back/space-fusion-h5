<template>
  <div class="treat-info h5-document-manage h-full w-full overflow-y-auto">
    <div class="h-full overflow-y-auto" v-if="isLogin && processInfo">
      <component
        :is="currentComponent"
        v-if="templateType !== -1"
        :visible="true"
        showType="h5"
        :processInfo="processInfo"
        :nodeId="nodeId"
        :showExamine="showExamine"
        @preview="handlePreview"
        @apply-node-success="handleApplyNodeSuccess"
        @apply-node="handleApplyNodeSuccess"
        @on-before-mount="openConferenceDetails"
        confirmDialogWidth="90%"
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

import {
  defineAsyncComponent,
  onBeforeMount,
  onMounted,
  ref,
  shallowRef,
} from 'vue'

import { useRoute } from 'vue-router'

import { saveToken } from '@monorepo/auth'

import { getSendDetailApi } from '@/api/oa-official-manage/documentManage'
import { getMeetingDetailApi } from '@/api/oa-official-manage/managementMeetings'
import type { getSendDetailRES } from '@/api/oa-official-manage/types/documentManageModel'
import { dingSnsAuthApi } from '@/api/sat-basic/ding'
import { TOKEN_KEY } from '@/enums/CacheEnum'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'
import Preview from '@/views/documentManage/components/Preview.vue'

import { useInit } from './hooks/index'

// 动态导入组件
const SendDocumentPreview = defineAsyncComponent(
  () => import('@/views/documentManage/components/SendDocumentPreview.vue')
)
const ReadDocInfoPreview = defineAsyncComponent(
  // () => import('./components/ReadDocInfoPreview.vue')
  () => import('@/views/documentManage/components/ReadDocInfoPreview.vue')
)
const MeetingPreview = defineAsyncComponent(
  () =>
    import(
      '@/views/meetingSystem/conferenceManagement/components/ConferenceDetails.vue'
    )
)

const { userSelectList, getMeetingDeviceConfig } = useInit()

// 使用shallowRef优化性能
const currentComponent = shallowRef()
const userStore = useUserStore()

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

onMounted(() => {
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
onMounted(() => {
  setRem()
  var targetElement = document.head
  // 禁止用户缩放
  targetElement.innerHTML +=
    '<meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0;" name="viewport" />'
  // 监听屏幕尺寸变化
  window.addEventListener('resize', setRem)
  initDD()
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
.h5-document-manage {
  padding: 10rem;

  :deep(.header-status) {
    .label {
      font-size: 12rem;
    }

    .value {
      font-size: 12rem;
    }
  }
}
</style>

<style lang="scss">
.grecaptcha-badge {
  display: none !important;
}

.el-button {
  height: 20rem !important;
  padding: 2rem 12rem !important;
  line-height: 10rem !important;

  span {
    font-size: 10rem !important;
    line-height: 10rem !important;
  }
}

.h5-document-manage {
  padding: 10rem;

  .header-status {
    height: 80rem !important;

    .value,
    .label {
      height: 40rem !important;
      font-size: 12rem;
      line-height: 40rem !important;
    }
  }

  .form-item {
    min-height: 60rem !important;
  }

  .treat-info-container {
    .info-title {
      font-size: 18rem !important;
    }
  }

  .form-label {
    font-size: 14rem !important;
  }

  .form-value {
    font-size: 10rem !important;
    line-height: 18rem;
    word-break: break-all;
    word-wrap: break-word;
    white-space: pre-wrap;
  }

  .form-text {
    font-size: 10rem !important;
  }

  .header-title {
    font-size: 14rem !important;
  }

  .info-title {
    height: 80rem !important;
    line-height: 80rem !important;
  }
}

.el-drawer__header {
  font-size: 20rem;

  .el-drawer__title {
    word-break: break-all;
    word-wrap: break-word;
    white-space: pre-wrap;
  }
}

.form-label-info {
  font-size: 10rem !important;
  line-height: 10rem !important;
}

.gap-4 {
  gap: 4rem !important;
}

.gap-2 {
  gap: 2rem !important;
}
.avatar-name-big {
  font-size: 12rem !important;
}

.avatar-name-small {
  font-size: 10rem !important;
}

.el-dialog__title {
  font-size: 12rem;
}

.el-message {
  width: 90%;
  .el-icon {
    font-size: 12rem;
    width: 10rem !important;
    height: 10rem !important;
  }
}
</style>

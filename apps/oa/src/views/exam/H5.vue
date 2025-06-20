<template>
  <div class="exam-h5 h-full w-full overflow-y-auto">
    <div class="h-full overflow-y-auto" v-if="isLogin">
      <AnswerSynopsisDialog :visible="true" @handle-re-exam="handleReExam" />

      <AnswerStatDialog
        v-model:visible="answerStatDialogVisible"
        @handle-re-exam="handleReExam"
      />
      <TestDialog
        v-model:visible="testDialogVisible"
        @handle-submit="handleSubmitTest"
      />
    </div>
    <div
      v-else
      :class="[{ 'use-vxe-loading': !isLogin }]"
      class="h-full w-full"
    ></div>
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

import { ElMessage } from 'element-plus'

import { saveToken } from '@monorepo/auth'

import {
  deleteExamTaskApi,
  getExamDetailApi,
  getExamRecordIdApi,
  getExamTaskDetailApi,
  getExamTaskListShowApi,
  getTestListApi,
  pushExamApi,
  showRecordPaper,
  startExamApi,
} from '@/api/exam'
import { getSendDetailApi } from '@/api/oa-official-manage/documentManage'
import { dingSnsAuthApi } from '@/api/sat-basic/ding'
import { TOKEN_KEY } from '@/enums/CacheEnum'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import AnswerStatDialog from './components/AnswerStatDialog.vue'
import AnswerSynopsisDialog from './components/AnswerSynopsisDialog.vue'
import TestDialog from './components/TestDialog.vue'

// 使用shallowRef优化性能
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
          handleDetail()
        })
        .catch((err) => {
          alert(JSON.stringify(err))
        })
    })
  }
}

const answerStatDialogVisible = ref(false)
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

const nodeId = ref('1935165225403375618')
const details = ref()
const handleDetail = async () => {
  const res = await getSendDetailApi(nodeId.value)
}

const testDialogVisible = ref(false)
const handleReExam = async (row: any) => {
  if (row.status != 1) {
    ElMessage.warning('考试未开始')
    return
  }

  const startRes = await startExamApi({
    id: row.id,
    type: row.hadExam ? '2' : '1',
  })

  if (startRes.status) {
    if (startRes.msg && startRes.msg == '101') {
      ElMessage.info('考试进行中')
      const res = await getExamRecordIdApi(row.id)
      if (res.status) {
        const { info } = await showRecordPaper(res.info)
        eventbus.$emit('startTest', info)
      }
    } else {
      const { info } = await showRecordPaper(startRes.info.id)
      eventbus.$emit('startTest', info)
    }
  }
}

const handleSubmitTest = async (examRecordId: string) => {
  const res = await getExamDetailApi(examRecordId)
  if (res.status) {
    eventbus.$emit('answerStat', {
      // @ts-ignore
      ...res.info,
      // @ts-ignore
      recordVoList: [res.info.recordVo],
    })
  }
}

onBeforeMount(() => {
  localStorage.setItem(TOKEN_KEY, '')
  const route = useRoute()
  const params = route.params
  //   nodeId.value = params.processId as string
  isLogin.value = true
})
onMounted(() => {
  var targetElement = document.head
  // 禁止用户缩放
  targetElement.innerHTML +=
    '<meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0;" name="viewport" />'
  // 监听屏幕尺寸变化
  window.addEventListener('resize', setRem)
  //   initDD()
  eventbus.$emit('answerSynopsis', nodeId.value)
})
</script>

<style lang="scss" scoped></style>

<style lang="scss">
.exam-h5 {
  color: var(--text-primary);
  background-color: var(--bg-page);
}
</style>

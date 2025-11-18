<template>
  <div
    class="treat-info h5-document-manage h-full w-full overflow-y-auto bg-(--bg-page) text-(--text-primary)"
  >
    <div class="h-full overflow-y-auto" v-if="isLogin">
      <LowCodeDetailsDialog
        v-model:visible="addOrEditDialogVisible"
        showType="h5"
        ref="lowCodeRef"
        @changeFormId="initFormProcess"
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
import lowCodeAPI from '@common/api/low-code/index'
// 钉钉登录
import { dingSnsAuthApi } from '@common/api/sat-basic/ding'
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
// 缓存枚举
import { TOKEN_KEY } from '@common/enums/CacheEnum'
import { useLowCode } from '@common/store/modules/lowCode'
import LowCodeDetailsDialog from '@common/views/LowCodeView/components/LowCodeDetailsDialog.vue'
import { ProcessTypeEnum } from '@common/views/LowCodeView/config'
// 用户store
import { useUserStore } from '@oa/store'

import {
  defineAsyncComponent,
  nextTick,
  onBeforeMount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { saveToken } from '@monorepo/auth'

const props = defineProps({})

const emit = defineEmits(['close'])

const lowCode = useLowCode()

const addOrEditDialogVisible = ref(true)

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
          handleApplyNodeSuccess()
        })
        .catch((err) => {
          alert(JSON.stringify(err))
        })
    })
  }
}

const init = () => {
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
  // initDD()
  isLogin.value = true
  handleApplyNodeSuccess()
}

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  getUserSelectList().then((res) => {
    if (res.status) {
      lowCode.setUserSelect(res.info)
    }
  })
}

onMounted(() => {
  init()
  userSelectList()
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

const nodeId = ref('')

const lowCodeRef = ref()
const handleDetail = async (processId: string) => {
  nextTick(() => {
    if (!lowCodeRef.value) {
      return
    }

    lowCodeRef.value.getApproval({ id: processId })
  })
}

const handleApplyNodeSuccess = () => {
  handleDetail(nodeId.value)
}

const initFormProcess = async (detailId: string) => {
  // 获取表单流程数据
  const getProcessDetail = async () => {
    const res = await lowCodeAPI.getProcessDetail(lowCode.formDetail?.id || '')

    if (res.status && !res.info) {
      // 不走流程审批
      lowCode.setHasStartPermission(true)
      return
    }

    console.log(111)

    if (res.status) {
      const processJson = JSON.parse(res.info.processJson)
      // 为流程节点添加value属性
      const processJsonWithValue = addValueToProcessNodes(processJson)
      lowCode.setProcessDetail({
        ...res.info,
        processJson: processJsonWithValue,
      })

      // 不限制发起人
      if (!processJsonWithValue.properties.userList.length) {
        lowCode.setHasStartPermission(true)
      }
      // 限制发起人
      else if (userStore.userInfo) {
        const isStartPermission = processJsonWithValue.properties.userList.some(
          (item: any) => item.id == userStore.userInfo?.userId
        )

        lowCode.setHasStartPermission(isStartPermission)
      }
    }
  }

  // 获取默认值
  const getDefaultValue = (node: any) => {
    if (!node || !userStore.userInfo?.userId) return null

    if (node.type == ProcessTypeEnum.START) {
      return [userStore.userInfo.userId]
    }

    if (node.properties.commonApprover == ProcessTypeEnum.SELF) {
      return [userStore.userInfo.userId]
    }

    if (node.properties?.userList?.length) {
      return node.properties.userList
    }
  }

  // 递归为流程节点添加value属性
  const addValueToProcessNodes = (node: any): any => {
    if (!node) return null

    // 为当前节点添加value属性
    const nodeWithValue = {
      ...node,
      userItem: setProcessDefaultItems(node),
      value: getDefaultValue(node),
    }

    if (node.type == ProcessTypeEnum.ROUTE) {
      node.conditionNodes.forEach((item: any) => {
        item.childNode = addValueToProcessNodes(item.childNode)
      })
    }

    // 递归处理childNode
    if (node.childNode) {
      nodeWithValue.childNode = addValueToProcessNodes(node.childNode)
    }

    return nodeWithValue
  }

  // 设置流程默认值
  const setProcessDefaultItems = (node: any) => {
    if (!node || !userStore.userInfo?.userId) return null
    if (node.type === ProcessTypeEnum.START) {
      return [lowCode.userMap[userStore.userInfo.userId]]
    }

    if (node.properties.commonApprover == ProcessTypeEnum.SELF) {
      return [lowCode.userMap[userStore.userInfo.userId]]
    }

    if (node.properties?.userList?.length) {
      return node.properties.userList.map((item: any) => lowCode.userMap[item])
    }
    return {}
  }

  const res = await lowCodeAPI.getFormDetail(detailId)
  if (res.status) {
    const data = {
      ...res.info,
      formConfig: {
        ...JSON.parse(res.info.formConfig),

        controlConfigs: JSON.parse(res.info.formConfig).controlConfigs.map(
          (item: any) => {
            return {
              ...item,
              controlConfig: {
                ...item.controlConfig,
                field: item.fieldName,
              },
            }
          }
        ),
      },
    }
    lowCode.setFormDetail(data)
    getProcessDetail()

    nextTick(() => {
      if (!lowCodeRef.value) {
        return
      }
      lowCodeRef.value.h5Open()
    })
  }
}

onBeforeMount(() => {
  localStorage.setItem(TOKEN_KEY, '')
  const route = useRoute()
  const params = route.params
  nodeId.value = params.processId as string
})
</script>

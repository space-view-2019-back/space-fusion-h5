<template>
  <div class="h-full">
    <div ref="searchRef">
      <Search />
    </div>
    <div :style="{ height: `calc(100% - ${height}px)` }">
      <Table />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import lowCodeAPI from '../../api/low-code'
import { getRoleUserMapApi } from '../../api/sat-basic/role'
import { useLowCode } from '../../store/modules/lowCode'
import { useUserStore } from '../../store/modules/user'
import Search from './components/Search.vue'
import Table from './components/Table.vue'
import { ProcessTypeEnum } from './config'

const searchRef = ref<HTMLElement>()
// 监听Search高度
const { height } = useElementSize(searchRef)

// 获取路由实例
const route = useRoute()

const lowCode = useLowCode()
const userStore = useUserStore()

// 递归为流程节点添加value属性
const addValueToProcessNodes = async (node: any): Promise<any> => {
  if (!node) return null

  // 为当前节点添加value属性
  const nodeWithValue = {
    ...node,
    userItem: setProcessDefaultItems(node),
    value: await getDefaultValue(node),
  }

  if (node.type == ProcessTypeEnum.ROUTE) {
    for (const item of node.conditionNodes) {
      item.childNode = await addValueToProcessNodes(item.childNode)
    }
  }

  // 递归处理childNode
  if (node.childNode) {
    nodeWithValue.childNode = await addValueToProcessNodes(node.childNode)
  }

  return nodeWithValue
}

// 获取默认值
const getDefaultValue = async (node: any) => {
  if (!node || !userStore.userInfo?.userId) return null

  if (node.type == ProcessTypeEnum.START) {
    return [userStore.userInfo.userId]
  }

  if (node.properties.commonApprover == ProcessTypeEnum.SELF) {
    return [userStore.userInfo.userId]
  }

  if (node.properties.commonApprover == ProcessTypeEnum.ROLE) {
    const res = await getRoleUserMapApi(node.properties.roleList)
    return Object.values(res.info).flat()
  }

  if (node.properties?.userList?.length) {
    return node.properties.userList
  }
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

// 获取表单流程数据
const getProcessDetail = async () => {
  const res = await lowCodeAPI.getProcessDetail(lowCode.formDetail?.id || '')

  if (res.status && !res.info) {
    // 不走流程审批
    lowCode.setHasStartPermission(true)
    return
  }

  if (res.status) {
    const processJson = JSON.parse(res.info.processJson)
    // 为流程节点添加value属性
    const processJsonWithValue = await addValueToProcessNodes(processJson)

    lowCode.setProcessDetail({
      ...res.info,
      processJson: processJsonWithValue,
    })

    console.log(processJsonWithValue, 'processJsonWithValue----------------')

    // 不限制发起人
    if (!processJsonWithValue.properties.userList.length) {
      lowCode.setHasStartPermission(true)
    }
    // 限制发起人
    else if (userStore.userInfo) {
      const isStartPermission =
        processJsonWithValue.properties.userList.includes(
          userStore.userInfo.userId
        )
      lowCode.setHasStartPermission(isStartPermission)
    }
  }
}

const getDetail = async (detailId: string) => {
  const res = await lowCodeAPI.getFormDetail(detailId || '1966398703275098114')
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
                fieldName: item.fieldName,
              },
            }
          }
        ),
      },
    }
    lowCode.setFormDetail(data)
    getProcessDetail()
  }
}

// 页面初始化完成后获取动态路由参数
onMounted(() => {
  // 获取路由参数
  const fullPath = route.fullPath
  const [_, detailId] = fullPath.split('/LowCodeView/')

  if (detailId) {
    getDetail(detailId as string)
  } else {
    ElMessage.warning('无效表单Id')
  }
})
</script>

<style scoped lang="scss"></style>

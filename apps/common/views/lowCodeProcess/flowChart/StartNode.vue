<template>
  <div
    class="node-wrap-box start-node"
    :class="[
      `node_${node.nodeId}`,
      lowCode.currentNode?.nodeId === node.nodeId ? 'node-active' : '',
    ]"
    :id="node.nodeId"
    @click="openDrawer"
  >
    <div>
      <div class="title start" style="background: rgb(87, 106, 149)">
        <span>{{ node.name }}</span>
      </div>
      <div class="content">
        <div class="text">{{ getStartNodeText(node) }}</div>
        <span role="img" aria-label="right" class="anticon anticon-right arrow">
          <el-icon :size="16"><ArrowRight /></el-icon>
        </span>
      </div>
    </div>
  </div>
  <AddNodeBtn :node="node" />
</template>

<script setup lang="ts">
import { ArrowRight } from '@element-plus/icons-vue'

import { onMounted } from 'vue'

import { useLowCode } from '../../../store'
import eventbus from '../../../utils/eventbus'
import { InitiatorPermissionType } from '../../lowCode/config/index'
import AddNodeBtn from './AddNodeBtn.vue'

interface Props {
  node: any
}

const props = defineProps<Props>()

const lowCode = useLowCode()

const openDrawer = () => {
  lowCode.setCurrentNode(props.node)
  eventbus.$emit('showDrawer')
}

const setStartNodeUserList = () => {
  const formConfig = JSON.parse(lowCode.formDesign.formConfig)

  if (!formConfig?.initiatorPermissionList) {
    return
  }

  if (
    formConfig?.initiatorPermissionList[0].permissionType ==
    InitiatorPermissionType.ALL
  ) {
    props.node.properties = {
      userList: [],
    }
    return
  }

  const userList = formConfig?.initiatorPermissionList
    .filter(
      (item: any) => item.permissionType == InitiatorPermissionType.SPECIFIED
    )
    .map((item: any) => item.userId)

  if (userList.length) {
    props.node.properties = {
      userList: userList,
    }
  }
}

onMounted(() => {
  setStartNodeUserList()
})

const getStartNodeText = (node: any) => {
  return node.properties?.userList?.length > 0
    ? node.properties.userList
        .map((item: any) => lowCode.userNicknameMap[item])
        .join('，')
    : '公司所有人'
}
</script>

<style scoped lang="scss"></style>

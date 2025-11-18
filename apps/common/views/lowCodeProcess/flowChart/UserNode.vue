<template>
  <div
    class="node-wrap-box"
    :class="[
      `node_${node.nodeId}`,
      node.nodeId &&
        lowCode.currentNode?.nodeId === node.nodeId &&
        'node-active',
    ]"
    @click="openDrawer"
  >
    <div>
      <div
        class="title"
        :class="node.type === 'approver' ? 'approver' : 'notifier'"
        :style="`background: ${node.type === 'approver' ? 'rgb(254, 162, 73)' : 'rgb(50, 150, 250)'}`"
      >
        <svg-icon
          :icon-class="node.type === 'approver' ? 'user' : 'cc'"
          size="12"
          color="#fff"
          style="margin-right: 2px"
        />
        <input
          v-if="!lowCode.processDefinition?.published"
          ref="editInput"
          v-model="node.name"
          @click.stop
          class="editable-input"
          @focus="startEdit"
          @blur="saveEdit"
          @keydown.enter="saveEdit"
          @keydown.esc="cancelEdit"
        />
        <span v-else>{{ node.name }}</span>
        <span
          role="img"
          aria-label="close"
          tabindex="-1"
          class="anticon anticon-close close"
        >
          <svg-icon
            @click.stop="handleClose"
            icon-class="close"
            size="16"
            color="#fff"
            v-if="!lowCode.processDefinition?.published"
          />
        </span>
      </div>
      <div class="content">
        <div class="text">{{ getApproverText(node) }}</div>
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

import { nextTick, ref } from 'vue'

import {
  ActTypeEnum,
  ApprovalTypeEnum,
  ProcessTypeEnum,
} from '../../../api/code-wave-process/process'
import { useLowCode } from '../../../store'
import eventbus from '../../../utils/eventbus'
import AddNodeBtn from './AddNodeBtn.vue'

interface Props {
  node: any
}

const props = defineProps<Props>()

const lowCode = useLowCode()

// 编辑状态管理
const cacheName = ref('')
const editInput = ref<HTMLInputElement>()

// 获取审批人显示文本
const getApproverText = (node: any) => {
  const {
    approvalType,
    commonApprover,
    commonNotifier,
    userList,
    roleList,
    actType,
  } = node.properties

  /* 如果是抄送节点 */
  if (node.type === ProcessTypeEnum.NOTIFIER) {
    let list = []
    if (commonNotifier.includes('specifiedMember') && userList.length > 0) {
      list = userList.map((item: string) => lowCode.userNicknameMap[item])
    }
    if (commonNotifier.includes('role') && roleList.length > 0) {
      list = list.concat(
        roleList.map((item: string) => lowCode.roleNicknameMap[item])
      )
    }
    return list.join('，')
  }

  /* 如果是审批节点 */
  if (approvalType === ApprovalTypeEnum.AUTO_AGREE) {
    return '自动通过'
  } else if (approvalType === ApprovalTypeEnum.AUTO_REFUSE) {
    return '自动拒绝'
  } else {
    // 人工
    if (commonApprover === 'self') {
      return '发起人自己'
    } else if (commonApprover === 'role') {
      const roleListText = roleList?.map(
        (item: string) => lowCode.roleNicknameMap[item]
      )
      return roleListText?.join('，') || ''
    } else if (commonApprover === 'specifiedMember') {
      if (actType === ActTypeEnum.AND && userList.length) {
        return userList.length + '人会签'
      } else if (actType === ActTypeEnum.OR && userList.length) {
        return userList.length + '人或签'
      } else {
        const userListText = userList?.map(
          (item: string) => lowCode.userNicknameMap[item]
        )
        return userListText?.join('，') || ''
      }
    }
  }
}

const openDrawer = () => {
  lowCode.setCurrentNode(props.node)
  eventbus.$emit('showDrawer')
}

// 开始编辑
const startEdit = () => {
  cacheName.value = props.node.name
}

// 保存编辑
const saveEdit = () => {
  props.node.name = props.node.name?.trim()
  nextTick(() => {
    editInput.value?.blur()
  }).then(() => {
    eventbus.$emit('saveProcess')
  })
}

// 取消编辑
const cancelEdit = () => {
  props.node.name = cacheName.value
  nextTick(() => {
    editInput.value?.blur()
  })
}

const handleClose = () => {
  eventbus.$emit('deleteSelf', props.node.prevId)
}
</script>

<style lang="scss" scoped>
.editable-input {
  height: 20px;
  background: transparent;
  border-radius: 2px;
  font-size: inherit;
  font-family: inherit;
  padding: 2px 4px;
  outline: none;
  min-width: 60px;
  color: var(--text-white);
}

.editable-input:focus {
  margin: 2px;
  color: #333;
  border: 1px solid var(--success-color);
  background-color: var(--text-white);
}
</style>

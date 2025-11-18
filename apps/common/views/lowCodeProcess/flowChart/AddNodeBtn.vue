<template>
  <div class="add-node-btn-box">
    <div class="add-node-btn">
      <Button
        type="primary"
        circle
        ref="buttonRef"
        size="small"
        v-click-outside="onClickOutside"
        :disabled="lowCode.processDefinition?.published"
      >
        <el-icon :size="14"><Plus /></el-icon>
      </Button>

      <el-popover
        ref="popoverRef"
        :virtual-ref="buttonRef"
        placement="right-start"
        :width="260"
        trigger="click"
        :show-arrow="false"
        virtual-triggering
      >
        <div class="add-node-btn-content">
          <div
            class="add-node-btn-content-item"
            @click="handleClick('approver')"
          >
            <div class="add-node-btn-content-item-icon">
              <svg-icon icon-class="common-user" size="16" color="#fff" />
            </div>
            <span>审批人</span>
          </div>
          <div
            class="add-node-btn-content-item"
            @click="handleClick('notifier')"
          >
            <div class="add-node-btn-content-item-icon">
              <svg-icon icon-class="cc" size="14" color="#fff" />
            </div>
            <span>抄送人</span>
          </div>
          <div class="add-node-btn-content-item" @click="handleClick('route')">
            <div class="add-node-btn-content-item-icon">
              <svg-icon icon-class="common-branch" size="14" color="#fff" />
            </div>
            <span>条件分支</span>
          </div>
          <!-- <div
            class="add-node-btn-content-item"
            @click="handleClick('parallel')"
          >
            <div class="add-node-btn-content-item-icon">
              <svg-icon icon-class="parallel" size="14" color="#fff" />
            </div>
            <span>并行分支</span>
          </div> -->
        </div>
      </el-popover>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { ref } from 'vue'

import type { PopoverInstance } from 'element-plus'
import { ClickOutside as vClickOutside } from 'element-plus'

import { Button } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import { ApprovalTypeEnum } from '../../../api/code-wave-process/process'
import eventbus from '../../../utils/eventbus'
import { useLowCode } from '../../../store'

const lowCode = useLowCode()

const props = defineProps({
  node: {
    type: Object,
    required: true,
    default: () => ({}),
  },
})

const buttonRef = ref<InstanceType<typeof Button>>()
const handleClick = (type: 'approver' | 'notifier' | 'route' | 'parallel') => {
  if (type === 'parallel') {
    const newChildNode = createNewRouteNode()
    newChildNode.prevId = props.node.nodeId
    if (props.node.childNode) {
      // @ts-ignore
      newChildNode.conditionNodes[0].childNode = props.node.childNode
      props.node.childNode.prevId = newChildNode.conditionNodes[0].nodeId
      props.node.childNode = newChildNode
    } else {
      handleClick('route')
    }
  } else {
    const newChildNode =
      type === 'route' ? createNewRouteNode() : createNewNode(type)
    if (props.node.childNode) {
      const cloneOldNode = cloneDeep(props.node.childNode)
      props.node.childNode = newChildNode
      newChildNode.prevId = props.node.nodeId
      // @ts-ignore
      newChildNode.childNode = cloneOldNode
      cloneOldNode.prevId = newChildNode.nodeId
    } else {
      props.node.childNode = newChildNode
      newChildNode.prevId = props.node.nodeId
    }
  }
  eventbus.$emit('saveProcess')
}

const createNewNode = (type: 'approver' | 'notifier') => {
  const properties =
    type === 'approver'
      ? {
          approvalType: ApprovalTypeEnum.MANUAL,
          commonApprover: 'specifiedMember',
        }
      : {
          commonNotifier: [],
        }
  return {
    name:
      type === 'approver'
        ? '审批' + getRandomId().slice(0, 5)
        : '抄送' + getRandomId().slice(0, 5),
    type: type,
    prevId: null,
    nodeId: getRandomId(),
    properties: {
      ...properties,
    },
  }
}

const createNewRouteNode = () => {
  const routeId = getRandomId()
  return {
    type: 'route',
    prevId: null,
    nodeId: routeId,
    conditionNodes: [
      {
        name: '条件1',
        type: 'condition',
        prevId: routeId,
        nodeId: getRandomId(),
        properties: {
          conditions: [[]],
        },
      },
      {
        name: '默认条件',
        type: 'condition',
        prevId: routeId,
        nodeId: getRandomId(),
        isdefault: true,
        properties: {
          conditions: [[]],
        },
      },
    ],
    properties: {},
  }
}

const popoverRef = ref<PopoverInstance>()
const onClickOutside = () => {
  popoverRef.value?.hide()
}
</script>

<style scoped lang="scss">
.add-node-btn-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  .add-node-btn-content-item {
    display: flex;
    align-items: center;
    padding: 8px;
    gap: 8px;
    border-radius: 8px;
    cursor: pointer;
    &:hover {
      color: var(--primary-color);
      background-color: var(--fill-darker);
    }
    .add-node-btn-content-item-icon {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    &:nth-child(1) {
      .add-node-btn-content-item-icon {
        background-color: #fea249;
      }
    }
    &:nth-child(2) {
      .add-node-btn-content-item-icon {
        background-color: #469efb;
      }
    }
    &:nth-child(3) {
      .add-node-btn-content-item-icon {
        background-color: #45cf9b;
      }
    }
    &:nth-child(4) {
      .add-node-btn-content-item-icon {
        transform: rotate(90deg);
        background-color: #21b6c1;
      }
    }
  }
}
</style>

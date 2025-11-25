<template>
  <div class="EacTAFpgs0q5ckdosvNA">
    <div class="IRfncIhJmbHQ2b_JemVK">
      <button class="oNFRNP5PYnxhmMRzMS6m" @click="handleAddCondition">
        添加条件
      </button>

      <!-- 渲染每个条件分支 -->
      <div
        v-for="(condition, index) in node.conditionNodes"
        :key="condition.nodeId"
        class="col-box"
      >
        <!-- 左侧覆盖线 -->
        <div v-if="index === 0" class="top-left-cover-line"></div>
        <div v-if="index === 0" class="bottom-left-cover-line"></div>

        <!-- 右侧覆盖线 -->
        <div
          v-if="index === node.conditionNodes.length - 1"
          class="top-right-cover-line"
        ></div>
        <div
          v-if="index === node.conditionNodes.length - 1"
          class="bottom-right-cover-line"
        ></div>

        <div class="condition-node">
          <div class="condition-node-box">
            <div
              class="auto-judge"
              :class="[
                `node_${condition.nodeId}`,
                {
                  'default-branch-condition': condition.isdefault,
                  'node-active':
                    lowCode.currentNode?.nodeId === condition.nodeId,
                },
              ]"
              @click="() => openDrawer(condition)"
            >
              <!-- 左排序按钮 -->
              <div
                v-if="hasLeftSort(index)"
                class="sort-left"
                @click.stop="handleSortLeft(index)"
              >
                <el-icon class="svg-icon left" :size="16">
                  <ArrowLeft />
                </el-icon>
              </div>

              <div class="title-wrapper">
                <template v-if="!condition.isdefault">
                  <input
                    v-if="!lowCode.processDefinition?.published"
                    ref="editInput"
                    v-model="condition.name"
                    @click.stop
                    class="editable-input"
                    @focus="startEdit(condition)"
                    @blur="saveEdit(condition)"
                    @keydown.enter="saveEdit(condition)"
                    @keydown.esc="cancelEdit(condition)"
                  />
                  <span v-else>{{ condition.name }}</span>
                </template>
                <span v-else class="default-branch-title-wrapper">
                  <span>默认条件</span>
                  <Tooltip
                    content="当未满足其他条件时，系统自动创建默认条件，确保条件分支完整"
                    placement="top"
                  >
                    <el-icon class="default-branch-tip" :size="16">
                      <QuestionFilled />
                    </el-icon>
                  </Tooltip>
                </span>
                <span class="priority-title">优先级{{ index + 1 }}</span>
                <el-icon
                  v-if="
                    !condition.isdefault &&
                    !lowCode.processDefinition?.published
                  "
                  @click.stop="handleCopy(condition)"
                  class="svg-icon copy"
                  :size="16"
                >
                  <CopyDocument />
                </el-icon>
                <el-icon
                  v-if="!lowCode.processDefinition?.published"
                  @click.stop="removeCondition(condition)"
                  class="svg-icon close"
                  :size="16"
                >
                  <Close />
                </el-icon>
              </div>

              <div class="content">
                <div>{{ getConditionText(condition) }}</div>
              </div>

              <!-- 右排序按钮 -->
              <div
                v-if="hasRightSort(index)"
                class="sort-right"
                @click.stop="handleSortRight(index)"
              >
                <el-icon class="svg-icon right" :size="16">
                  <ArrowRight />
                </el-icon>
              </div>
            </div>
            <AddNodeBtn :node="condition" />
          </div>
        </div>

        <!-- 渲染条件分支下的子节点 -->
        <FlowNode v-if="condition.childNode" :node-data="condition.childNode" />
      </div>
    </div>
    <AddNodeBtn :node="node" />
    <!-- 渲染分支后的子节点 -->
    <FlowNode v-if="node.childNode" :node-data="node.childNode" />
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft,
  ArrowRight,
  Close,
  CopyDocument,
  QuestionFilled,
} from '@element-plus/icons-vue'

import { nextTick, ref } from 'vue'

import { Input, Tooltip } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

import { useLowCode } from '../../../store'
import eventbus from '../../../utils/eventbus'
import {
  inputNumberCondition,
  tableInputNumberOptions,
  tableMultipleSelectOptions,
  tableSingleSelectOptions,
} from '../config'
import AddNodeBtn from './AddNodeBtn.vue'
import FlowNode from './FlowNode.vue'

const lowCode = useLowCode()

interface Props {
  node: any
}

const props = defineProps<Props>()
// 编辑状态管理
const editingConditionId = ref<string | null>(null)
const editingName = ref('')

// 获取条件显示文本
const getConditionText = (condition: any) => {
  if (condition.isdefault) {
    return '其他条件进入此流程'
  }
  // 检查是否有条件配置
  if (
    !condition.properties?.conditions ||
    condition.properties.conditions.length === 0 ||
    condition.properties.conditions.every((group: any[]) => group.length === 0)
  ) {
    return '请设置条件'
  }

  const conditionGroups = condition.properties.conditions

  // 处理每个条件组（用"或"连接）
  const groupTexts = conditionGroups
    .map((group: any[]) => {
      if (!group || group.length === 0) {
        return ''
      }

      // 处理组内条件（用"且"连接）
      const conditionTexts = group
        .map((cond: any) => {
          return formatSingleCondition(cond)
        })
        .filter((text: string) => text) // 过滤空文本

      return conditionTexts.join(' 且 ')
    })
    .filter((text: string) => text) // 过滤空文本

  return groupTexts.join(' 或 ')
}

// 格式化单个条件
const formatSingleCondition = (condition: any) => {
  if (!condition) return ''
  switch (condition.type) {
    case 'dingtalk_user':
      return formatUserCondition(condition)
    case 'select':
      return formatSelectCondition(condition)
    case 'inputNumber':
      return formatInputNumberCondition(condition)
    case 'dingtalk_formula':
      return formatFormulaCondition(condition)
    default:
      return `${condition.label || '未知条件'}`
  }
}

// 格式化用户条件
const formatUserCondition = (condition: any) => {
  const { label, userList } = condition
  if (!userList || userList.length === 0) {
    return `${label}：未设置`
  }

  if (userList.length > 6) {
    return `${label}：${lowCode.userNicknameMap[userList[0]]}，等${userList.length}人`
  } else {
    const userNames = userList.map((userId: string) => {
      return lowCode.userNicknameMap[userId] || userId
    })

    return `${label}：${userNames.join('、')}`
  }
}

const formatSelectCondition = (condition: any) => {
  const { label, value, multiple, options, parentFieldId, logic } = condition

  const valueLabelMaps =
    options?.reduce((acc: any, option: any) => {
      acc[option.value] = option.label
      return acc
    }, {}) || {}
  if (!value || value.length === 0) {
    return `${label}：未设置`
  }

  if (parentFieldId) {
    let logicStr = ''
    const options = multiple
      ? tableMultipleSelectOptions
      : tableSingleSelectOptions
    logicStr = options.find((item) => item.value === logic)?.label || ''

    let valueLable = ''
    if (multiple) {
      // 根据value找到对应的label
      valueLable = value
        .map((val: string) => {
          return valueLabelMaps[val] || val
        })
        .join('、')
    } else {
      valueLable = valueLabelMaps[value] || value
    }
    return `${label}：${logicStr} ${valueLable || '未设置'}`
  } else {
    if (multiple) {
      // 根据value找到对应的label
      const selectedLabels = value.map((val: string) => {
        return valueLabelMaps[val] || val
      })

      return `${label}：${selectedLabels.join('、')}`
    } else {
      return `${label}：${valueLabelMaps[value]}`
    }
  }
}

// 格式化自定义条件
const formatInputNumberCondition = (condition: any) => {
  const { label, value, logic, parentFieldId } = condition
  let logicStr = ''
  if (parentFieldId) {
    logicStr =
      tableInputNumberOptions.find((item) => item.value === logic)?.label || ''
    return `${label}：${logicStr} ${value || '未设置'}`
  } else {
    const logicLable = inputNumberCondition.find(
      (item) => item.value === logic
    )?.label
    logicStr = `${logicLable} ${value}`
    return `${label}：${logicStr || '未设置'}`
  }
}

// 格式化公式条件
const formatFormulaCondition = (condition: any) => {
  const { label, formula } = condition
  if (!formula) {
    return `${label}：未设置`
  }

  return `${label}：${formula}`
}

// 创建新条件节点模板
const createConditionNode = (prevId: string, index: number) => {
  return {
    name: `条件${index}`,
    type: 'condition',
    prevId: prevId,
    nodeId: getRandomId(),
    properties: {
      conditions: [[]],
    },
    isDefaultName: false,
  }
}

const handleAddCondition = () => {
  if (!props.node.conditionNodes) {
    props.node.conditionNodes = []
  }

  const conditionNodes = props.node.conditionNodes

  // 查找是否存在默认条件
  const defaultConditionIndex = conditionNodes.findIndex(
    (node: any) => node.isdefault
  )

  // 计算新条件的序号（不包括默认条件）
  const normalConditionCount = conditionNodes.filter(
    (node: any) => !node.isdefault
  ).length
  const newConditionIndex = normalConditionCount + 1

  // 创建新的条件节点
  const newCondition = createConditionNode(props.node.nodeId, newConditionIndex)

  // 根据是否存在默认条件决定插入位置
  if (defaultConditionIndex !== -1) {
    // 存在默认条件，在默认条件前面插入
    conditionNodes.splice(defaultConditionIndex, 0, newCondition)
  } else {
    // 不存在默认条件，添加到末尾
    conditionNodes.push(newCondition)
  }
  eventbus.$emit('saveProcess')
}

// 向左排序（优先级提高）
const handleSortLeft = (index: number) => {
  console.log('handleSortLeft', index)
  if (!props.node.conditionNodes || index <= 0) return

  const conditionNodes = props.node.conditionNodes
  const currentNode = conditionNodes[index]
  const targetNode = conditionNodes[index - 1]

  // 如果当前节点是默认条件，不允许移动
  if (currentNode.isdefault) return

  // 如果目标节点是默认条件，不允许交换
  if (targetNode.isdefault) return

  // 交换位置
  conditionNodes[index] = targetNode
  conditionNodes[index - 1] = currentNode
  eventbus.$emit('saveProcess')
}

// 向右排序（优先级降低）
const handleSortRight = (index: number) => {
  if (
    !props.node.conditionNodes ||
    index >= props.node.conditionNodes.length - 1
  )
    return

  const conditionNodes = props.node.conditionNodes
  const currentNode = conditionNodes[index]
  const targetNode = conditionNodes[index + 1]

  // 如果当前节点是默认条件，不允许移动
  if (currentNode.isdefault) return

  // 如果目标节点是默认条件，不允许交换
  if (targetNode.isdefault) return

  // 交换位置
  conditionNodes[index] = targetNode
  conditionNodes[index + 1] = currentNode
  eventbus.$emit('saveProcess')
}

// 深度复制条件节点并生成新的ID
const deepCloneCondition = (condition: any, newPrevId: string): any => {
  const cloned = JSON.parse(JSON.stringify(condition))

  // 生成新的nodeId
  cloned.nodeId = getRandomId()
  cloned.prevId = newPrevId
  cloned.name = cloned.name + '（复制）'

  // 如果有子节点，递归复制子节点
  if (cloned.childNode) {
    cloned.childNode = deepCloneChildNode(cloned.childNode, cloned.nodeId)
  }

  return cloned
}

// 深度复制子节点
const deepCloneChildNode = (childNode: any, newPrevId: string): any => {
  const cloned = JSON.parse(JSON.stringify(childNode))
  cloned.nodeId = getRandomId()
  cloned.prevId = newPrevId
  cloned.name = cloned.name + '（复制）'

  // 如果是分支节点，需要递归复制所有条件节点
  if (cloned.type === 'route' && cloned.conditionNodes) {
    cloned.conditionNodes = cloned.conditionNodes.map((condNode: any) =>
      deepCloneCondition(condNode, cloned.nodeId)
    )
  }

  // 如果有子节点，继续递归
  if (cloned.childNode) {
    cloned.childNode = deepCloneChildNode(cloned.childNode, cloned.nodeId)
  }

  return cloned
}

const handleCopy = (condition: any) => {
  if (!props.node.conditionNodes) return

  const conditionNodes = props.node.conditionNodes

  // 找到当前条件的索引
  const currentIndex = conditionNodes.findIndex(
    (node: any) => node.nodeId === condition.nodeId
  )
  if (currentIndex === -1) return

  // 深度复制条件节点
  const clonedCondition = deepCloneCondition(condition, props.node.nodeId)

  // 修改复制条件的名称（注意：用户已经在 deepCloneChildNode 中添加了"（复制）"后缀）
  // 这里不需要再修改名称，因为已经在复制过程中处理了

  // 将复制的条件插入到被复制条件的后面
  conditionNodes.splice(currentIndex + 1, 0, clonedCondition)
  eventbus.$emit('saveProcess')
}

const removeCondition = (condition: any) => {
  if (!props.node.conditionNodes) return

  const conditionNodes = props.node.conditionNodes

  // 找到要删除的条件索引
  const currentIndex = conditionNodes.findIndex(
    (node: any) => node.nodeId === condition.nodeId
  )
  if (currentIndex === -1) return
  if (conditionNodes.length > 2) {
    // 如果conditionNodes.length > 2，则删除当前条件
    conditionNodes.splice(currentIndex, 1)
    eventbus.$emit('saveProcess')
  } else {
    // 如果conditionNodes.length === 2，则删除整个分支，即删除props.node
    // eventbus.$emit('deleteChildNode', props.node.prevId)
    eventbus.$emit('deleteSelf', props.node.prevId)
  }
}

const hasLeftSort = (index: number) => {
  return index > 0 && !props.node.conditionNodes[index].isdefault
}

const hasRightSort = (index: number) => {
  return (
    index < props.node.conditionNodes.length - 1 &&
    !props.node.conditionNodes[index].isdefault &&
    !props.node.conditionNodes[index + 1]?.isdefault
  )
}

// 开始编辑条件名称
const cacheName = ref('')

const startEdit = (condition: any) => {
  cacheName.value = condition.name
  // editingConditionId.value = condition.nodeId
  // editingName.value = condition.name
  // nextTick(() => {
  //   // 使用 DOM 查询来找到当前编辑的输入框
  //   const currentInput = document.querySelector(
  //     `.node_${condition.nodeId} .editable-input`
  //   ) as HTMLInputElement
  //   if (currentInput && typeof currentInput.focus === 'function') {
  //     currentInput.focus()
  //   }
  // })
}

// 保存编辑
const saveEdit = (condition: any) => {
  condition.name = condition.name?.trim()
  nextTick(() => {
    eventbus.$emit('saveProcess')
  })
}

// 取消编辑
const cancelEdit = (condition: any) => {
  condition.name = cacheName.value
}

const openDrawer = (node: any) => {
  if (node.isdefault) return
  lowCode.setCurrentNode(node)
  eventbus.$emit('showDrawer')
}
</script>

<style scoped lang="scss">
.EacTAFpgs0q5ckdosvNA {
  display: flex;
  -webkit-box-orient: vertical;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  -ms-flex-wrap: wrap;
  flex-wrap: wrap;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  min-height: 270px;
  width: 100%;
  -ms-flex-negative: 0;
  flex-shrink: 0;

  .IRfncIhJmbHQ2b_JemVK {
    display: flex;
    overflow: visible;
    min-height: 180px;
    height: auto;
    border-bottom: 2px solid #e1e2e5;
    border-top: 2px solid #e1e2e5;
    position: relative;
    margin-top: 15px;
  }
  .oNFRNP5PYnxhmMRzMS6m {
    border: none;
    outline: none;
    user-select: none;
    justify-content: center;
    font-size: 12px;
    padding: 0 10px;
    height: 30px;
    line-height: 30px;
    border-radius: 15px;
    color: var(--primary-color);
    background: #fff;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1);
    position: absolute;
    top: -16px;
    left: 50%;
    transform: translateX(-50%);
    transform-origin: center center;
    cursor: pointer;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    -webkit-transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
    transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
    &:hover {
      transform: translateX(-50%) scale(1.1);
      box-shadow: 0 8px 16px 0 rgba(0, 0, 0, 0.1);
    }
    &:active {
      transform: translateX(-50%);
      box-shadow: none;
    }
  }
}

.editable-input {
  height: 20px;
  background: transparent;
  border-radius: 2px;
  font-size: inherit;
  font-family: inherit;
  padding: 2px 4px;
  outline: none;
  width: 120px;
}

.editable-input:focus {
  margin: 2px;
  color: #333;
  border: 1px solid var(--success-color);
  background-color: var(--text-white);
}
</style>

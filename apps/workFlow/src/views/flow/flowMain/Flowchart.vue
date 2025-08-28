<template>
  <div class="flow-container">
    <!-- 1.流程图 -->
    <div class="root-node-wrap">
      <div class="flow-editor-node branch">
        <div class="nodes list-group" :key="randomKey">
          <div class="larkflow-path-startnode">
            <div class="larkflow-path-startnode-text">
              <span>开始</span>
              <span>{{ getScheduledStartTime }}</span>
            </div>
            <div class="larkflow-path-startnode-bottom-line">
              <div class="larkflow-path-startnode-bottom-line-btn">
                <AddNode :user="user" :add-branch-or-card="addBranchOrCard" />
              </div>
            </div>
          </div>
          <flow-editor-node
            v-for="item in flowMainData.nodeList"
            :data="item"
            :key="item.stepId"
            :class="'list-group-item-' + item.id"
          />
          <div class="larkflow-path-endnode">
            <span>结束</span>
            <span>{{ getScheduledEndTime }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- 更新流程dialog -->
  <el-dialog
    v-model="updateDialogVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    title="提示"
    width="380"
  >
    <span style="font-size: 14px">当前流程不是最新，请立即刷新后操作</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="updateProcess" type="primary">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'
import Sortable from 'sortablejs'

import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { onBeforeMount } from 'vue'
import { onBeforeUnmount } from 'vue'

import { ElMessage } from 'element-plus'

import { getNodeListApi, moveNodeApi } from '@/api/node'
import { getProcessTimeApi, removeBranch } from '@/api/process'
import { useWorkFlowStore } from '@/store'
import { useUserStore } from '@/store'
import EvenBus from '@/utils/eventbus'
import eventbus from '@/utils/eventbus'

import {
  Branch,
  Card,
  createBranch,
  createBranchByCard,
  createCard,
  createGroup,
  Group,
} from '../hooks'
import { useNode, useNodeUtil } from '../hooks/useNode'
import { useProcess } from '../hooks/useProcess'
import {
  AccessStatusEnum,
  NodeJoinDetailEnum,
  NodeOperateTypeEnum,
  NodeTypeEnum,
} from '../types'
import AddNode from './AddNode.vue'
import FlowEditorNode from './FlowEditorNode.vue'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const { getCardAndBranchByCardId, getBranchByBranchId } = useNodeUtil()

onBeforeMount(() => {
  console.log('onBeforeMount', flowMainData.value)
})

const flowMainData = computed(() => {
  if (workFlowStore.currentFlow === 'flowMainData') {
    return workFlowStore.flowMainData
  } else {
    return workFlowStore.flowChildData
  }
})

const { removeNodeById, saveNode } = useNode()
const { computedAccessTime } = useProcess()

const getScheduledStartTime = computed(() => {
  return workFlowStore.getConfig?.startTime.slice(0, -3)
})
const getScheduledEndTime = computed(() => {
  return workFlowStore.getProcessInfo?.processEndTime.slice(0, -3)
})

/**
 * 判断当前流程是否是最新的
 */
async function validProcessIsLatest() {
  const processId = workFlowStore.getConfig.id!
  const oldProcessUpdateTime = workFlowStore.getProcessInfo?.processUpdateTime
  if (!oldProcessUpdateTime) return false
  const {
    status,
    info: { processUpdateTime },
  } = await getProcessTimeApi(processId)
  if (!status) return false
  if (oldProcessUpdateTime !== processUpdateTime) {
    updateDialogVisible.value = true
    return false
  }
  return processUpdateTime
}

/**
 * 添加分支(非根节点), 时间需要更新，节点状态选择默认
 */
async function addBranch(preNode: Card | Branch) {
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const { startTime, endTime } = computedAccessTime(
    workFlowStore.getFlowData.nodeList,
    preNode.id!
  )
  let newBranch = createBranch(startTime, endTime)
  newBranch.preNodeId = preNode.id
  newBranch.processTime = processUpdateTime

  const { status: success2, info } = await saveNode(newBranch)
  if (!success2) return
  const processInfo = info[newBranch.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.status) {
    workFlowStore.setFlowMainData(promise.info)
    setTimeout(() => {
      nextTick(() => {
        newBranch.children.forEach((group) => {
          group.children.forEach((card) => {
            const id = info[card.fakeId].id
            blinkBorderColor(id)
          })
        })
      })
    }, 0)
  }
}

/**
 * 添加同级分支
 */
async function addSiblingBranch(branch: any) {
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  // 计算时间
  let startTime = ''
  let endTime = ''
  if (branch.accessStatus === AccessStatusEnum.NO_ACCESS) {
    // 如果分支是不接入
    const flow = workFlowStore.getFlowData.nodeList
    const findIndex = flow.findIndex((e: Card | Branch) => e.id === branch.id)
    const preTargetId = findIndex > 0 ? flow[findIndex - 1].id : null
    const times = computedAccessTime(flow, preTargetId)
    startTime = times.startTime
    endTime = times.endTime
  } else {
    // 如果分支是接入的
    startTime = branch.scheduledStartTime
    endTime = branch.scheduledLastEndTime
  }

  let newGroup: Group = createGroup(null, startTime, endTime)
  newGroup.parentId = branch.id
  newGroup.preNodeId = branch.children[branch.children.length - 1].id
  newGroup.processTime = processUpdateTime
  let { status, info } = await saveNode(newGroup)
  if (!status) return
  const processInfo = info[newGroup.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.status) {
    workFlowStore.setFlowMainData(promise.info)
    setTimeout(() => {
      nextTick(() => {
        newGroup.children.forEach((card) => {
          const id = info[card.fakeId].id
          blinkBorderColor(id)
        })
      })
    }, 0)
  }
}

/**
 * 删除group或branch
 */
async function delBranch(group: Group) {
  // 判断流程是否是最新的
  const newProcessTime = await validProcessIsLatest()
  if (!newProcessTime) return

  for (let i = 0; i < flowMainData.value.nodeList.length; i++) {
    let element = flowMainData.value.nodeList[i]
    if (element.id && element.id === group.parentId) {
      if (element.children.length < 3) {
        /* 如果当前分支只有2个group,则将剩下的一个转成card */
        const branchId = group.parentId
        const otherGroup = element.children.find((e: Card) => e.id !== group.id)
        const saveCardIds = otherGroup.children.map((card: any) => card.id)
        const { status } = await removeBranch({
          branchId,
          groupNodeId: group.id!,
        })
        if (status) {
          const processId = workFlowStore.getConfig.id!
          const promise = await getNodeListApi(processId)
          if (promise.status) {
            ElMessage.success('删除成功')
            workFlowStore.setFlowMainData(promise.info)
            await setProcessInfo(processId)
            setTimeout(() => {
              nextTick(() => {
                saveCardIds.forEach((id: string) => {
                  blinkBorderColor(id)
                })
              })
            }, 0)
          }
          break
        }
      } else {
        /* 如果当前分支只有3个及以上group,则清除当前group */
        for (let j = 0; j < element.children.length; j++) {
          const e = element.children[j]
          if (e.id && e.id === group.id) {
            const status = await removeNodeById(group.id!)
            if (status) {
              ElMessage.success('删除成功')
              const processId = workFlowStore.getConfig.id!
              const promise = await getNodeListApi(processId)
              if (promise.status) {
                workFlowStore.setFlowMainData(promise.info)
                await setProcessInfo(processId)
              }
              break
            }
          }
        }
      }
    }
  }
}

/**
 * 添加操作（非根节点）
 */
async function addCard(card: { propsData: Card; nodeType: NodeTypeEnum }) {
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const { startTime, endTime } = computedAccessTime(
    workFlowStore.getFlowData.nodeList,
    card.propsData.id!
  )
  console.log(startTime, endTime)
  const newCard = createCard(card.nodeType, startTime, endTime)
  newCard.preNodeId = card.propsData.id!
  newCard.parentId = card.propsData.parentId
  newCard.processTime = processUpdateTime
  const { status: success2, info } = await saveNode(newCard)
  if (!success2) return
  const processInfo = info[newCard.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.status) {
    workFlowStore.setFlowMainData(promise.info)
    const newCardId = info[newCard.fakeId].id
    setTimeout(() => {
      nextTick(() => {
        blinkBorderColor(newCardId)
      })
    }, 0)
  }
}

function blinkBorderColor(id: string) {
  let element = document.getElementById(`${id}_style`)
  if (!element) {
    return
  }
  const color1 = '#05ff00' // 闪烁颜色1
  const color2 = 'blue' // 闪烁颜色2
  let currentColor = color1
  element.style.borderColor = color1

  const interval = 300 // 闪烁间隔时间，单位为毫秒
  const intervalId = setInterval(() => {
    element!.style.borderColor = currentColor
    currentColor = currentColor === color1 ? color2 : color1
  }, interval)
  setTimeout(() => {
    clearInterval(intervalId)
    element!.style.borderColor = '#aaaaaa'
  }, 2000) // 总闪烁时间：2秒
}

/**
 * 删除操作
 */
async function delCard(currentCard: any) {
  // 判断流程是否是最新的
  const newProcessTime = await validProcessIsLatest()
  if (!newProcessTime) return

  const status = await removeNodeById(currentCard.id)
  if (status) {
    ElMessage.success('删除成功')
    const processId = workFlowStore.getConfig.id!
    // 如果删除的是当前抽屉中的节点，则关闭抽屉
    if (
      workFlowStore.currentDrawerDataId === currentCard.id &&
      workFlowStore.isDrawerOpen
    ) {
      eventbus.$emit('closeDrawer')
      workFlowStore.setCurrentDrawerDataId('')
    }
    const promise = await getNodeListApi(processId)
    if (promise.status) {
      workFlowStore.setFlowMainData(promise.info)
      await setProcessInfo(processId)
      // 如果删除的不是当前抽屉中的节点，则更新抽屉中的节点
      if (
        workFlowStore.isDrawerOpen &&
        workFlowStore.currentDrawerDataId !== currentCard.id
      ) {
        const { card } = getCardAndBranchByCardId(
          workFlowStore.getFlowData.nodeList,
          workFlowStore.currentDrawerDataId
        )
        if (card) {
          eventbus.$emit('showDrawer', card)
        } else {
          eventbus.$emit('closeDrawer')
        }
      }
    }
  }
}

/**
 * 更新流程
 */
const updateDialogVisible = ref(false)
const updateProcess = async () => {
  const processId = workFlowStore.getConfig.id!
  const { status, info } = await getNodeListApi(processId)
  if (status) {
    ElMessage.success('流程已更新到最新')
    updateDialogVisible.value = false
    workFlowStore.setFlowMainData(info)
    await setProcessInfo(processId)
  }
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
    workFlowStore.setProcessInfo(info)
    return info
  }
}

/**
 * 根节点添加分支或操作
 */
const addBranchOrCard = async (type: NodeOperateTypeEnum) => {
  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const { startTime, endTime } = computedAccessTime(
    workFlowStore.getFlowData.nodeList,
    null
  )
  let node: Branch | Card
  if (type === NodeOperateTypeEnum.BRANCH) {
    // 添加分支
    node = createBranch(startTime, endTime)
  } else {
    // 添加操作
    node = createCard(type as unknown as NodeTypeEnum, startTime, endTime)
  }
  node.processTime = processUpdateTime
  const { status: success2, info } = await saveNode(node)
  if (!success2) return
  const processInfo = info[node.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('添加成功')
  const processId = workFlowStore.getConfig.id!
  const promise = await getNodeListApi(processId)
  if (promise.status) {
    workFlowStore.setFlowMainData(promise.info)
    const newCardId = info[node.fakeId].id
    if (type === NodeOperateTypeEnum.BRANCH) {
      setTimeout(() => {
        nextTick(() => {
          node.children.forEach((group: Group) => {
            group.children.forEach((card) => {
              const id = info[card.fakeId].id
              console.log(id)

              blinkBorderColor(id)
            })
          })
        })
      }, 0)
    } else {
      setTimeout(() => {
        nextTick(() => {
          blinkBorderColor(newCardId)
        })
      }, 0)
    }
  }
}

/**
 * card 转branch
 */
async function cardToBranch(card: Card) {
  let newBranch: Branch
  if (
    card.accessStatus === AccessStatusEnum.NO_ACCESS ||
    card.nodeType === NodeTypeEnum.MILEPOST
  ) {
    ElMessage.error('节点状态为非接入状态，不允许转为分支')
    return
  } else {
    newBranch = createBranchByCard(card)
    // 如果节点状态是非接入状态，不允许修改
    // const preTargetId =
    //   findIndex > 0 ? flowMainData.value.nodeList[findIndex - 1].id : null
    //   const times = computedAccessTime(flowMainData.value.nodeList, preTargetId)
    // newBranch = createBranchByCard(card,times)
  }

  // 判断流程是否是最新的
  const processUpdateTime = await validProcessIsLatest()
  if (!processUpdateTime) return

  const processId = workFlowStore.getConfig.id!
  let findIndex = flowMainData.value.nodeList.findIndex(
    (node: Card) => node.id === card.id
  )
  const { status: success1, info: info1 } = await removeNodeById(card.id!)
  if (!success1) return
  const promise = await setProcessInfo(processId)
  if (findIndex > 0) {
    const preNode = flowMainData.value.nodeList[findIndex - 1]
    newBranch.preNodeId = preNode.id
  }
  newBranch.processTime = promise?.processUpdateTime || info1.processUpdateTime
  const { status, info } = await saveNode(newBranch)
  if (!status) return
  const processInfo = info[newBranch.fakeId].processInfo
  workFlowStore.setProcessInfo(processInfo)
  ElMessage.success('转换成功')
  const { status: success2, info: info2 } = await getNodeListApi(processId)
  if (success2) {
    workFlowStore.setFlowMainData(info2)
    setTimeout(() => {
      nextTick(() => {
        newBranch.children.forEach((group) => {
          group.children.forEach((card) => {
            const id = info[card.fakeId].id
            blinkBorderColor(id)
          })
        })
      })
    }, 0)
  }
}

/**
 * 拖拽节点
 */
const sortableRef = ref<Sortable | null>(null)
const initSortableItem = (element: HTMLElement) => {
  sortableRef.value = Sortable.create(element, {
    handle: '.list-group-item',
    filter: '.not-move',
    animation: 200,
    group: {
      name: 'nested',
      pull: true,
      put: true,
    },
    onEnd: async (e: any) => {
      // 1.位置没变化时，证明没有交换成功
      if (e.oldIndex === e.newIndex && e.from.id === e.to.id) {
        return
      }
      const id = e.item.id
      // 2.拖动的元素没有id时，直接返回
      if (!id) return
      const { card, group } = getCardAndBranchByCardId(
        workFlowStore.getFlowData.nodeList,
        id
      )
      const branch = getBranchByBranchId(workFlowStore.getFlowData.nodeList, id)
      // 3.拖动的元素存在id，既不是card也不是branch,直接返回
      if (!card && !branch) return
      const parentId = e.item.parentNode?.id
      const previousId = e.item.previousElementSibling?.id
      const nextId = e.item.nextElementSibling?.id
      // 4.元素不能拖动到首和尾，否则重置
      if (!previousId && !nextId) {
        resetSortable()
        ElMessage.warning('不能拖动到流程之外')
        return
      }
      // 5.如果该元素为branch，则不能拖动到别的branch中
      if (branch && parentId) {
        resetSortable()
        ElMessage.warning('分支不能拖拽到分支内')
        return
      }
      // 6.节点有关联子节点或者子流程或被关联，不能被拖动
      if (
        card?.nodeJoinDetail &&
        (card.nodeJoinDetail[NodeJoinDetailEnum.JOIN_NODE].length > 0 ||
          card.nodeJoinDetail[NodeJoinDetailEnum.JOIN_PROCESS].length > 0 ||
          card.nodeJoinDetail[NodeJoinDetailEnum.NODE_JOIN].length > 0)
      ) {
        resetSortable()
        ElMessage.warning('节点有关联子节点或者子流程或被关联，不能被拖动')
        return
      }
      // 7.分组里面如果只剩一个有效节点，这个节点也不能移动
      if (group) {
        const accessNodeList: Card[] = group.children.filter((e: Card) => {
          if (
            e.accessStatus === AccessStatusEnum.ACCESS &&
            e.nodeType !== NodeTypeEnum.MILEPOST
          ) {
            return true
          }
          return false
        })
        if (
          accessNodeList.length < 1 ||
          (accessNodeList.length === 1 && accessNodeList[0].id === id)
        ) {
          resetSortable()
          ElMessage.warning('分组里面如果只剩一个有效节点，这个节点也不能移动')
          return
        }
      }
      // 8.如果该元素为card，可以放行
      try {
        const nodeId = id
        let preNodeId = null
        let groupNodeId = null
        if (parentId) {
          // 分支内部
          if (previousId) {
            // group的第2-n个元素
            preNodeId = previousId
          } else {
            // group的第一个元素
            preNodeId = null
          }
          groupNodeId = parentId
        } else {
          // 分支外部
          preNodeId = previousId || null
        }
        const processId = workFlowStore.getConfig.id!
        const { status } = await moveNodeApi(
          processId,
          nodeId,
          preNodeId,
          groupNodeId
        )
        if (status) {
          ElMessage.success('交换成功')
          // 刷新列表
          const promise = await getNodeListApi(processId)
          if (promise.status) {
            workFlowStore.setFlowMainData(promise.info)
            await setProcessInfo(processId)
          }
        } else {
          resetSortable()
        }
      } catch (error) {
        console.error(error)
        resetSortable()
      }
    },
    onStart() {},
  })
}

const initSortable = () => {
  // 查看节点无需拖拽
  if (workFlowStore.gotoFlowInfo?.processId) {
    return
  }

  // 权限2，关联子节点时，新打开的流程不需要拖拽
  if (workFlowStore.currentFlow === 'FlowNodeData') {
    sortableRef.value?.destroy()
    return
  }

  setTimeout(() => {
    nextTick(() => {
      const listGroups = document.querySelectorAll('.list-group')
      listGroups.forEach((listGroup) => {
        initSortableItem(listGroup as HTMLElement)
      })
    })
  }, 300)
}
const randomKey = computed(() => workFlowStore.randomKey)
const resetSortable = () => {
  workFlowStore.setFlowMainData(cloneDeep(flowMainData.value))
}

// 跳转到对应流程节点
const gotoNode = () => {
  if (!workFlowStore.gotoFlowInfo?.processId) return
  const targetElement = document.querySelector(
    `.list-group .list-group-item-${String(workFlowStore.gotoFlowInfo?.reqId)}`
  )
  if (targetElement) {
    targetElement.scrollIntoView({ behavior: 'smooth' })

    const targetNode = targetElement.querySelector(
      '.flow-editor-node-container'
    ) as HTMLElement

    targetNode?.click()

    // 创建透明容器
    const container = document.createElement('div')
    container.className = 'blinking-container'
    container.id = 'blinkingContainer'
    targetNode.appendChild(container)
    // 3秒后自动移除
    setTimeout(() => {
      targetNode.removeChild(container)
    }, 6000)
  }
}

onMounted(() => {
  initSortable()
  gotoNode()

  EvenBus.$on('initSortable', initSortable)

  EvenBus.$on('addSiblingBranch', (branch: any) => {
    addSiblingBranch(branch)
  })
  EvenBus.$on('addBranch', (branch: any) => {
    addBranch(branch)
  })
  EvenBus.$on('delBranch', (group: any) => {
    delBranch(group)
  })
  EvenBus.$on('addCard', (branch: any) => {
    addCard(branch)
  })
  EvenBus.$on('delCard', (card: any) => {
    delCard(card)
  })
  EvenBus.$on('cardToBranch', (card: any) => {
    cardToBranch(card)
  })
})
onUnmounted(() => {
  document.body.style['cursor'] = 'default'
  EvenBus.$off('addSiblingBranch')
  EvenBus.$off('addBranch')
  EvenBus.$off('delBranch')
  EvenBus.$off('addCard')
  EvenBus.$off('delCard')
  EvenBus.$off('cardToBranch')
})

onBeforeUnmount(() => {
  // @ts-ignore
  workFlowStore.setGotoFlowInfo({})
})
</script>

<style lang="scss">
.flow-container {
  height: 100%;

  /* 重置和保存 */
  .flow-btns {
    position: fixed;
    left: 230px;
    z-index: 999;
  }

  .root-node-wrap {
    display: flex;
    align-items: center;
    justify-content: center;

    .flow-editor-node {
      margin: 0 auto;

      div {
        box-sizing: border-box;
      }

      &.branch {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        padding: 0 20px;

        // min-height: 100%;
      }

      .nodes {
        display: flex;
        flex-direction: column;
        align-items: center;

        .larkflow-path-startnode {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 310px;
          height: 118px;
          margin-top: 20px;
          text-align: center;

          .larkflow-path-startnode-text {
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            min-width: 100px;
            padding: 6px 10px;
            font-size: 14px;
            text-align: center;
            color: var(--text-white);
            background-color: var(--primary-color);
            border-radius: 4px;
          }

          .larkflow-path-startnode-bottom-line {
            position: relative;
            flex: 1;
            width: 2px;
            background-color: var(--text-regular);

            &-btn {
              position: absolute;
              top: 30%;
              z-index: 9;
              display: inline-block;
              width: 40px;
              transform: translateX(-50%);

              .add-node-btn {
                font-size: 24px;
                cursor: pointer;
                color: var(--text-primary);
                background-color: var(--fill-dark);
                border: 1px solid var(--border-dark);
                border-radius: 50%;
              }

              .bottom-btn-hover {
                position: absolute;
                top: -22px;
                left: 34px;
                z-index: 999;
                display: none;
                padding: 10px;
                background-color: var(--fill-dark);
                border-radius: 8px;
                box-shadow: 0 4px 16px 0 rgb(0 0 0 / 7.5%);

                .el-button {
                  width: 74px;
                  height: 56px;
                  padding: 0;
                  margin: 0;
                  border: none;

                  .btn-content {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;

                    .svg-icon {
                      font-size: 16px;
                    }
                  }
                }

                &::after {
                  position: absolute;
                  top: 28px;
                  left: -3px;
                  z-index: -1;
                  width: 10px;
                  height: 10px;
                  content: '';
                  background-color: var(--fill-dark);
                  border-top: solid 4px var(--fill-dark);
                  border-right: solid 4px var(--fill-dark);
                  transform: rotate(-135deg);
                }
              }

              .bottom-btn {
                position: relative;

                &:hover .bottom-btn-hover {
                  display: flex !important;
                  justify-content: space-between;
                }
              }

              .expand-bottom-btn {
                position: absolute;
                top: 0;
                left: 0;
                width: 35px;
                height: 35px;

                &:hover + .bottom-btn .bottom-btn-hover {
                  display: flex !important;
                  justify-content: space-between;
                }
              }
            }
          }
        }

        .larkflow-path-endnode {
          position: relative;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 100px;
          padding: 6px 10px;
          font-size: 14px;
          text-align: center;
          color: var(--text-white);
          background-color: var(--primary-color);
          border-radius: 4px;
        }
      }

      .flow-editor-node {
        margin: 0 auto;

        .add-node-btn {
          font-size: 24px;
          color: var(--text-primary);
          cursor: pointer;
          background-color: var(--fill-dark);
          border: 1px solid var(--border-dark);
          border-radius: 50%;
        }

        .bottom-line-mask,
        .top-line-mask {
          position: absolute;
          display: block;
          width: 50%;
          height: 4px;
          background-color: var(--bg-page);
        }

        &.approval {
          position: relative;
          width: 280px;
          height: 188px;

          .top-arrow {
            position: absolute;
            top: -14px;
            left: 50%;
            display: inline-block;
            transform: translateX(-50%);

            .el-icon {
              font-size: 18px;
              color: var(--text-regular);
            }
          }

          .flow-editor-node-container {
            position: absolute;
            top: 0;
            left: 50%;
            z-index: 2;
            width: 260px;

            // height: 158px;
            transform: translateX(-50%);

            // border: 1px solid #111;
            .larkflow-steps-rectangle-card {
              position: relative;
              width: 260px;
              height: 100px;
              padding: 2px 6px;
              cursor: pointer;
              background-color: var(--fill-dark);
              border: 1px solid var(--border-dark);
              border-radius: 4px;
              transition: all 0.3s;
            }

            .larkflow-steps-ellipse-card {
              position: relative;
              width: 260px;
              height: 115px;
              padding: 16px;
              padding-top: 22px;

              // overflow: auto;
              cursor: pointer;
              background-color: var(--fill-dark);
              border: 1px solid var(--border-dark);
              border-radius: 50%;
              transition: all 0.3s;
            }

            .larkflow-steps-circular-card {
              position: relative;
              left: 50%;
              width: 120px;
              height: 120px;
              padding: 16px;
              padding-top: 22px;
              color: var(--text-white);
              cursor: pointer;
              background-color: var(--primary-color);
              border: 1px solid var(--border-dark);
              border-radius: 50%;
              transition: all 0.3s;
              transform: translateX(-50%);

              .larkflow-card-content {
                text-align: center;
              }
            }
          }

          .bottom-v-line {
            position: absolute;
            bottom: 0;
            left: 50%;
            width: 2px;
            height: 218px;
            background-color: var(--text-regular);
            transform: translateX(-50%);
          }

          .add-node-btn {
            position: absolute;
            bottom: 30px;
            left: 50%;
            z-index: 9;
            transform: translateX(-50%);
          }
        }

        &.route {
          position: relative;
          display: flex;
          flex-direction: column;

          .top-arrow {
            position: absolute;
            top: -14px;
            left: 50%;
            display: inline-block;
            transform: translateX(-50%);

            .el-icon {
              font-size: 20px;
              color: var(--text-regular);
            }
          }

          > .branches {
            display: flex;
            justify-content: center;
          }

          > .top-h-line {
            height: 2px;
            margin-top: 13px;
            margin-bottom: -15px;
            background-color: var(--text-regular);
          }

          > .bottom-h-line {
            height: 2px;
            background-color: var(--text-regular);
          }

          > .bottom-v-line {
            align-self: center;
            width: 2px;
            height: 60px;
            background-color: var(--text-regular);
          }

          .add-branch {
            z-index: 1;
            align-self: center;
            margin-bottom: 16px;
          }

          > .add-node-btn {
            align-self: center;
            margin-top: -43px;
            margin-bottom: 15px;
          }

          .flow-editor-node.branch:first-child > .top-line-mask {
            top: -32px;
            left: 0;
          }

          .flow-editor-node.branch:last-child > .top-line-mask {
            top: -32px;
            right: 0;
          }

          .flow-editor-node.branch:first-child > .bottom-line-mask {
            bottom: -3px;
            left: -1px;
          }

          .flow-editor-node.branch:last-child > .bottom-line-mask {
            right: -1px;
            bottom: -3px;
          }

          .flow-editor-node.branch > .bottom-v-line {
            display: block;
            flex-grow: 1;
            width: 2px;
            background-color: var(--text-regular);
          }
        }

        &.condition {
          position: relative;
          width: 310px;
          height: 170px;

          .flow-editor-node-container {
            position: absolute;
            top: 0;
            left: 0;
            z-index: 2;
            width: 310px;
            background: var(--fill-dark);

            .node-condition {
              position: relative;
              width: 310px;
              height: 100px;

              .larkflow-filter-container {
                box-sizing: border-box;
                padding: 20px 34px 20px 16px;
                cursor: pointer;
                background-color: var(--fill-dark);
                border: 1px solid transparent;
                border-radius: 8px;
                box-shadow: 0 4px 16px 0 rgb(31 35 41 / 10%);
                transition: border-color 0.3s;
              }

              .node-condition-con {
                height: 60px;
                overflow: hidden;
                font-size: 14px;
                line-height: 20px;
                color: var(--text-regular);
              }

              .filter-close {
                position: absolute;
                top: 16px;
                right: 16px;
                width: 14px;
                height: 14px;
                font-size: 18px;
                line-height: 13px;
                color: var(--text-regular);
                cursor: pointer;
                transition: 0.3s opacity;
              }

              .node-condition-con-empty {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;

                .node-condition-con-empty-btn {
                  margin-top: 8px;
                }
              }
            }
          }

          .bottom-v-line {
            position: absolute;
            bottom: 0;
            left: 154px;
            width: 2px;
            height: 160px;
            background-color: var(--text-regular);
          }

          .add-node-btn {
            position: absolute;
            bottom: 17px;
            left: 141px;
          }
        }

        &.branch {
          & > .top-v-line {
            position: absolute;
            top: -31px;
            left: calc(50% - 1px);
            display: block;
            width: 2px;
            height: 31px;
            background-color: var(--border-dark);
          }

          :first-child > .bottom-line-mask {
            bottom: -2px;
            left: -1px;
          }

          :first-child > .top-line-mask {
            top: -32px;
            left: 0;
          }
        }
      }

      .flow-editor-node-container {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 200px;
        border-radius: 8px;

        .guanbi {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 14px;
          height: 14px;
          font-size: 13px;
          line-height: 13px;
          color: var(--text-white);
          cursor: pointer;
          transition: 0.3s opacity;

          .el-icon-close {
            font-size: 18px;
          }
        }
      }
    }
  }

  /* 闪烁动画 */
  .blinking-container {
    position: absolute;
    top: -10px;
    left: -10px;
    right: -10px;
    bottom: -10px;
    background: transparent;
    border: 3px solid #ff6b6b;
    border-radius: 15px;
    animation: blink-smooth-v1 2.5s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes blink-smooth-v1 {
    0%,
    100% {
      opacity: 0.3;
      border-color: #ff6b6b;
      transform: scale(1);
    }
    25% {
      opacity: 0.7;
      border-color: #ffa500;
      transform: scale(1.02);
    }
    50% {
      opacity: 1;
      border-color: #4ecdc4;
      transform: scale(1.05);
    }
    75% {
      opacity: 0.7;
      border-color: #45b7d1;
      transform: scale(1.02);
    }
  }
}
</style>

<style lang="scss" scoped>
:deep(.el-switch) {
  position: absolute;
  top: 0;
}
</style>

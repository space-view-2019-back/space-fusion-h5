<script setup lang="ts">
import { onBeforeUnmount, onMounted, onUnmounted, reactive, ref } from 'vue'

import { Button } from '../../../../../packages/ui'
import { useLowCode } from '../../../store'
import eventbus from '../../../utils/eventbus'
import FlowChart from './FlowChart.vue'

const lowCode = useLowCode()

const INIT_SCALE = 1.0
const dragOptions = reactive({
  scale: INIT_SCALE,
  posX: 0,
  posY: 0,
})

onMounted(() => {
  // 在 document 而不是容器上监听，这样，即使鼠标移出了容器，也能正确处理拖拽结束。
  document.addEventListener('mousemove', doDrag)
  document.addEventListener('mouseup', stopDrag)
})

onUnmounted(() => {
  // 在 document 而不是容器上监听，这样，即使鼠标移出了容器，也能正确处理拖拽结束。
  document.removeEventListener('mousemove', doDrag)
  document.removeEventListener('mouseup', stopDrag)
  // 取消所有未处理的 requestAnimationFrame 调用，可以防止潜在的内存泄漏。
  if (rafId) cancelAnimationFrame(rafId)
})

let isDragging = ref(false)
let startX = 0
let startY = 0

/**
 * 开始拖拽
 * 仅允许鼠标中键（button === 1）或右键（button === 2）触发拖拽
 *
 * @param {MouseEvent} event - 鼠标事件对象
 */
const startDrag = (event: MouseEvent) => {
  // 禁止鼠标左键（button === 0）触发拖拽
  // if (event.button === 0) return

  // event.preventDefault()
  // event.stopPropagation()

  isDragging.value = true
  startX = event.clientX - dragOptions.posX
  startY = event.clientY - dragOptions.posY
}

let rafId: any = null
const doDrag = (event: MouseEvent) => {
  if (!isDragging.value) return
  if (rafId) cancelAnimationFrame(rafId)

  rafId = requestAnimationFrame(() => {
    dragOptions.posX = event.clientX - startX
    dragOptions.posY = event.clientY - startY
  })
}

const stopDrag = () => {
  if (rafId) cancelAnimationFrame(rafId)
  isDragging.value = false
}

/**
 * 处理鼠标滚轮事件（缩放）
 *
 * @param {WheelEvent} event - 滚轮事件对象
 */
const handleWheelZoom = (event: WheelEvent) => {
  // 阻止默认的滚轮行为
  event.preventDefault()
  // 获取滚轮的deltaY值，判断滚轮的方向
  const { deltaY } = event
  // 设置缩放的步长
  const SCALE_STEP = 0.05
  // 根据滚轮方向调整缩放比例
  dragOptions.scale =
    deltaY < 0
      ? Math.min(dragOptions.scale + SCALE_STEP, 3)
      : Math.max(dragOptions.scale - SCALE_STEP, 0.3)
}

/**
 * 阻止右键菜单弹出
 *
 * @param {MouseEvent} event - 鼠标事件对象
 */
const preventRightClickMenu = (event: MouseEvent) => {
  event.preventDefault() // 阻止右键菜单弹出
}

const closeFlowDrawer = () => {
  // eventbus.$emit('closeDrawer')
}

const handleEdit = () => {
  eventbus.$emit('copyProcessDefinition')
}

/**
 * 初始化移动和缩放
 */
const initDragAndZoom = () => {
  dragOptions.posX = 0
  dragOptions.posY = 0
  dragOptions.scale = INIT_SCALE
}

onMounted(() => {
  eventbus.$on('initDragAndZoom', initDragAndZoom)
})

onBeforeUnmount(() => {
  eventbus.$off('initDragAndZoom')
})
</script>

<template>
  <div
    @click="closeFlowDrawer"
    @mousedown="startDrag"
    @wheel="handleWheelZoom"
    @contextmenu="preventRightClickMenu"
    class="flow-chart-container"
    :class="{
      'cursor-grabbing': isDragging,
      'cursor-grab': !isDragging,
    }"
  >
    <div v-if="lowCode.processDefinition?.published" class="chart-tip">
      <span>历史版本只允许查看，如需再次使用需要先编辑后发布</span>
      <Button type="primary" link @click="handleEdit">编辑</Button>
    </div>
    <div
      class="--no-select"
      :style="{
        transform: `translate(${dragOptions.posX}px, ${dragOptions.posY}px) scale(${dragOptions.scale})`,
      }"
      :class="{
        'no-allow-edit': lowCode.processDefinition?.published,
      }"
    >
      <FlowChart />
    </div>
  </div>
</template>

<style scoped lang="scss">
.flow-chart-container {
  flex: 1;
  width: 100%;
  overflow: hidden;
  user-select: none;
}
.cursor-grabbing {
  cursor: grabbing;
}
.cursor-grab {
  cursor: grab;
}
.--no-select {
  user-select: none;
  will-change: transform;
}
.no-allow-edit {
  pointer-events: none;
  cursor: not-allowed;
}
.chart-tip {
  position: relative;
  margin-left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 12px;
  background-color: var(--fill-dark);
  border-radius: 16px;
  color: var(--text-regular);
  margin-bottom: 8px;
  z-index: 2;
}
</style>

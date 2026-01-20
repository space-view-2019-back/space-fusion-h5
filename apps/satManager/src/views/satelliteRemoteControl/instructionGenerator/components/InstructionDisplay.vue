<template>
  <div class="instruction-display flex h-full flex-col p-[10px]">
    <Input
      type="textarea"
      :model-value="templateInstruction"
      :autosize="{ minRows: 22, maxRows: 32 }"
      readonly
      class="mb-[15px] flex-1"
    />

    <div class="flex justify-end">
      <div class="flex items-center">
        <!-- Reject logic placeholder if needed -->
        <Button type="primary" size="small" class="mr-2" @click="handleCopy">
          一键复制
        </Button>
        <Button
          size="small"
          @click="showInsAddDialog"
          v-if="isReject"
          v-auth="['添加到任务', route, app.satellite?.id]"
        >
          添加到任务
        </Button>
      </div>
    </div>

    <!-- 指令添加对话框 -->
    <InstructionAddDialog ref="instructionAddDialog" />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store/index'

import { ref, toRefs } from 'vue'

import { useRoute } from 'vue-router'

import { ElInput, ElMessage } from 'element-plus'

import { Button, Input } from '@monorepo/ui'

import { useInstructionGenerator } from '../hooks/useInstructionGenerator'
import InstructionAddDialog from './InstructionAddDialog.vue'

const route = useRoute()
const app = useAppStore()
const { state } = useInstructionGenerator()
const { templateInstruction, isReject, idMap } = toRefs(state)

// 指令添加对话框引用
const instructionAddDialog = ref()

const handleCopy = async () => {
  if (!templateInstruction.value) {
    ElMessage.warning('指令内容为空')
    return
  }

  const result = await copyToClipboard(templateInstruction.value)
  if (result) {
    ElMessage.success('指令复制成功')
  } else {
    ElMessage.error('指令复制失败')
  }
}

const copyToClipboard = (text: string) => {
  // 检查 navigator.clipboard 是否可用
  if (navigator.clipboard && window.isSecureContext) {
    // 现代浏览器，使用 Clipboard API
    return navigator.clipboard
      .writeText(text)
      .then(() => {
        return Promise.resolve(true)
      })
      .catch((err) => {
        console.error('现代 Clipboard API 复制失败: ', err)
        // 如果现代 API 失败，可以尝试降级，这里直接拒绝
        return Promise.reject(err)
      })
  } else {
    // 降级方案：使用传统的 execCommand 方法

    // 1. 创建一个临时的 textarea 元素
    const textArea = document.createElement('textarea')
    textArea.value = text

    // 2. 将 textarea 移出视口，使其不可见
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    textArea.style.top = '-999999px'
    document.body.appendChild(textArea)

    // 3. 选中 textarea 的内容
    textArea.focus()
    textArea.select()

    return new Promise((resolve, reject) => {
      // 4. 执行复制命令
      const successful = document.execCommand('copy')

      // 5. 移除临时元素
      document.body.removeChild(textArea)

      if (successful) {
        resolve(true)
      } else {
        // 如果 execCommand 也失败了，则拒绝 Promise
        reject(new Error('execCommand 复制命令失败。'))
      }
    })
  }
}

const showInsAddDialog = () => {
  if (!templateInstruction.value) {
    ElMessage.error('添加指令为空')
    return
  }
  console.log(templateInstruction.value, 'templateInstruction')
  /* 组圈次指令对象 */
  let match
  let planInstructions = []
  let regex = /(.*)_(.*)\r\n(.*)/g
  while ((match = regex.exec(templateInstruction.value))) {
    let blockCategoryDesc = match[1]
    let insDesc = match[2]
    let insContent = match[3]
    let blockCategory = blockCategoryDesc === '数据块' ? 4 : 3
    planInstructions.push({
      instructionType: blockCategory,
      instructionTypeDesc: blockCategoryDesc,
      content: insContent,
      description: insDesc,
      applicationId: idMap.value[insContent],
    })
  }
  instructionAddDialog.value.openDialog(planInstructions)
}
</script>

<style scoped lang="scss">
.instruction-display {
  background-color: var(--fill-base);
  border-color: var(--border-lighter);
}
</style>

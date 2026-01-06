<template>
  <div class="tool-box-container">
    <el-tooltip
      v-for="item in toolList"
      :key="item.key"
      effect="dark"
      :content="item.tip"
      placement="right"
      popper-class="tool-box-tooltip"
    >
      <el-button @click="handleToolClick(item)">
        <SvgIcon
          :icon-class="item.icon"
          :style="{
            color: item.active ? '#6DFFE9' : '#FFFFFF',
          }"
        />
      </el-button>
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">
import { SvgIcon } from '@monorepo/svgIcon'

interface ToolItem {
  key: string
  icon: string
  tip: string
  active?: boolean
}

interface Props {
  toolList: ToolItem[]
}

defineProps<Props>()

const emit = defineEmits<{
  (e: 'toolClick', item: ToolItem): void
}>()

const handleToolClick = (item: ToolItem) => {
  emit('toolClick', item)
}
</script>

<style lang="scss" scoped>
.tool-box-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  border-radius: 6px;
  .el-button {
    width: 40px;
    height: 42px;
    border: none;
    padding: 7px 10px;
    margin: 0;
    border-radius: 0;
    background-color: rgba($color: #1c1c1c, $alpha: 0.7);
    &:hover {
      background-color: rgba($color: #1c1c1c, $alpha: 0.9);
    }
    :deep(.svg-icon) {
      width: 22px !important;
      height: 22px !important;
    }
  }
}
</style>

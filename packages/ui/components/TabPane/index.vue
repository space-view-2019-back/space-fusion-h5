<template>
  <el-tab-pane
    v-bind="mergedProps"
    :label="label"
    :name="name"
    :disabled="disabled"
    :lazy="lazy"
    @close="handleClose"
  >
    <template #label>
      <div class="custom-tab-pane-label select-none">
        <svg-icon
          icon-class="三角"
          size="10px"
          color="transparent"
          class="svg-icon1"
          v-if="!hideTriangle"
        />
        <div class="custom-tab-pane-label-text">
          <span>{{ label }}</span>
        </div>
        <svg-icon
          icon-class="三角"
          size="10px"
          color="transparent"
          class="svg-icon2"
          v-if="!hideTriangle"
        />
      </div>
    </template>

    <slot></slot>
  </el-tab-pane>
</template>

<script lang="ts" setup>
import { computed, useAttrs } from 'vue'

import type { TabPaneName } from 'element-plus'
import { ElTabPane } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

interface Props {
  /** 选项卡标题 */
  label?: string
  /** 唯一标识符，对应选项卡激活状态 */
  name: TabPaneName
  /** 是否禁用 */
  disabled?: boolean
  /** 是否延迟渲染 */
  lazy?: boolean
  // 不展示三角
  hideTriangle?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'close', name: TabPaneName): void
}>()

const attrs = useAttrs() as any

// 合并处理属性和透传属性
const mergedProps = computed(() => ({
  ...props,
  ...attrs,
  label: undefined, // 显式处理 label 属性
  name: undefined, // 显式处理 name 属性
  disabled: false, // 显式处理 disabled 属性
  lazy: false, // 显式处理 lazy 属性
  closable: false, // 标签是否可关闭
}))

const handleClose = (name: TabPaneName) => {
  emit('close', name)
}

defineOptions({
  name: 'EnhancedTabPane',
  inheritAttrs: false,
})
</script>

<style lang="scss" scoped>
.custom-tab-pane-label {
  position: relative;
  display: flex;
  align-items: end;
  margin: 0px 2px;
  padding-bottom: 1px;
  height: 100%;

  .custom-tab-pane-label-text {
    position: relative;
    display: inline-block;

    span {
      display: inline-block;
      width: 100%;
      height: calc(100% - 6px);
      padding: 8px 18px;
      font-size: var(--text-12);
      border-radius: 8px;
    }
  }

  .svg-icon1 {
    position: absolute;
    bottom: 1px;
    left: -9px;
  }

  .svg-icon2 {
    position: absolute;
    right: -10px;
    bottom: 1px;
    transform: rotate(90deg);
  }

  .active-line {
    width: 100%;
    height: 6px;
    transition: all 0.5s;
  }
}
</style>

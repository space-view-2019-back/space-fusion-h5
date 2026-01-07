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
      <slot name="label">
        <div
          class="custom-tab-pane-label relative select-none"
          :class="{
            'show-close-icon': customClose,
          }"
        >
          <svg-icon
            icon-class="三角"
            size="10px"
            color="transparent"
            class="svg-icon1"
            v-if="!hideTriangle"
          />
          <div class="custom-tab-pane-label-text">
            <span>{{ label }}</span>
            <svg-icon
              icon-class="cancel"
              class="cancel-icon"
              size="16px"
              color="var(--text-primary)"
              v-if="customClose"
              @click.stop="handleClose(label || '')"
            />
          </div>
          <svg-icon
            icon-class="三角"
            size="10px"
            color="transparent"
            class="svg-icon2"
            v-if="!hideTriangle"
          />
        </div>
      </slot>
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
  // 是否可关闭
  closable?: boolean
  // 是否展示自定义关闭事件
  customClose?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'close', name: TabPaneName): void
  (e: 'remove', name: TabPaneName): void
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
  closable: props.closable, // 标签是否可关闭
}))

const handleClose = (name: TabPaneName) => {
  emit('close', name)
  emit('remove', name)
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

  &.show-close-icon {
    span {
      padding: 8px 30px !important;
    }
  }

  .custom-tab-pane-label-text {
    position: relative;
    display: inline-block;
    display: flex;
    align-items: center;

    span {
      display: inline-block;
      width: 100%;
      height: calc(100% - 6px);
      padding: 8px 12px;
      font-size: var(--text-12);
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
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

<style lang="scss">
#app {
  .cancel-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    right: 5px;
    cursor: pointer;

    use {
      fill: var(--text-primary) !important;
    }

    &:hover {
      use {
        fill: var(--icon-regular) !important;
      }
    }
  }
}
</style>

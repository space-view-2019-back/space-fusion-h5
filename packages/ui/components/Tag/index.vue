<template>
  <el-tag
    v-bind="$attrs"
    :type="type"
    :closable="closable"
    :hit="hit"
    :color="color"
    :size="size"
    :effect="effect"
    :round="round"
    @close="handleClose"
    @click="handleClick"
  >
    <slot></slot>
  </el-tag>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

import { ElTag } from 'element-plus'

export type TagProps = {
  type?: 'success' | 'warning' | 'info' | 'danger' | 'primary'
  closable?: boolean
  hit?: boolean
  color?: string
  size?: 'large' | 'default' | 'small'
  effect?: 'dark' | 'light' | 'plain'
  round?: boolean
}

export type TagEmits = {
  close: (evt: MouseEvent) => void
  click: (evt: MouseEvent) => void
}

export default defineComponent({
  components: {
    ElTag,
  },
  inheritAttrs: false,
  props: {
    // 标签类型
    type: {
      type: String as () => TagProps['type'],
      default: 'primary',
    },
    // 是否可关闭
    closable: {
      type: Boolean as () => TagProps['closable'],
      default: false,
    },
    // 是否有边框描边
    hit: {
      type: Boolean as () => TagProps['hit'],
      default: false,
    },
    // 背景色
    color: {
      type: String as () => TagProps['color'],
      default: '',
    },
    // 尺寸
    size: {
      type: String as () => TagProps['size'],
      default: '',
    },
    // 主题
    effect: {
      type: String as () => TagProps['effect'],
      default: 'dark',
    },
    // 是否圆角
    round: {
      type: Boolean as () => TagProps['round'],
      default: false,
    },
  },
  emits: ['close', 'click'],
  setup(_, { emit }) {
    // 处理关闭事件
    const handleClose = (evt: MouseEvent) => {
      emit('close', evt)
    }

    // 处理点击事件
    const handleClick = (evt: MouseEvent) => {
      emit('click', evt)
    }

    return {
      handleClose,
      handleClick,
    }
  },
})
</script>

<style lang="scss" scoped>
.el-tag--primary.el-tag--dark {
  color: var(--text-secondary);
}
</style>

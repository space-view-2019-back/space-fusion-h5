<template>
  <div>
    <div class="key-information">
      <div
        id="scroll-container"
        ref="scrollContainerRef"
        class="key-information-content"
      >
        <!-- 虚拟滚动：phantom 以 getTotalSize 撑开滚动区域，行绝对定位按偏移平移 -->
        <div class="virtual-phantom" :style="{ height: `${totalSize}px` }">
          <div
            v-for="virtualRow in virtualItems"
            :key="keyInformations[virtualRow.index]?.id ?? virtualRow.index"
            :data-index="virtualRow.index"
            :ref="virtualizer.measureElement"
            class="virtual-row"
            :style="{ transform: `translateY(${virtualRow.start}px)` }"
          >
            <message-box
              :keyInformation="keyInformations[virtualRow.index]"
              :renderedHtml="renderedHtmlMap[virtualRow.index]"
              :class="{
                'last-one': virtualRow.index === keyInformations.length - 1,
                'is-alarm': keyInformations[virtualRow.index]?.msgType === 4,
              }"
              @click="curveQuery(keyInformations[virtualRow.index])"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual'

import { computed, ref, toRef } from 'vue'

import { useMarkdownRenderer } from '../hooks/useMarkdownRenderer'
import MessageBox from './MessageBox.vue'

const props = withDefaults(
  defineProps<{
    keyInformations: any[]
  }>(),
  {
    keyInformations: () => [],
  }
)

const emit = defineEmits<{
  (e: 'curveQuery', item: any): void
}>()

const { renderedHtmlMap } = useMarkdownRenderer(toRef(props, 'keyInformations'))

const scrollContainerRef = ref<HTMLElement>()

// 动态测高虚拟滚动：消息体为 markdown，行高不可预定。
// measureElement + data-index 由虚拟化器经 ResizeObserver 实测真实行高并自动校正，
// 注意与 Right.vue 定高模式的区别：行不可写死 height，否则破坏自然高度与测量
const virtualizer = useVirtualizer({
  get count() {
    return props.keyInformations.length
  },
  getScrollElement: () => scrollContainerRef.value || null,
  estimateSize: () => 72, // 首次实测前的预估行高，仅影响初始滚动位置估算
  overscan: 5,
})

const virtualItems = computed(() => virtualizer.value.getVirtualItems())
const totalSize = computed(() => virtualizer.value.getTotalSize())

/**
 * 滚动到最新消息（供 Left.vue 自动聚焦循环调用）
 * 虚拟化后末尾行可能未渲染，DOM 查询失效，必须经虚拟化器定位。
 * align: 'end'——末行底边对齐视口底边，即"到底部"。
 * behavior 必须用 'auto'（瞬时）而非 'smooth'：官方实现中平滑滚动仅测量
 * 目标附近缓冲区的行，且禁用落点实时校正，落地后窗口行实测使总高增长，
 * 滚动条从底部回落，需多轮轮询才能磨到底；瞬时模式下 scrollToIndex 的
 * reconcile 循环同帧实测、迭代校正，单次调用即收敛到真实底部
 */
const scrollToBottom = () => {
  const count = props.keyInformations.length
  if (count === 0) return
  virtualizer.value.scrollToIndex(count - 1, {
    align: 'end',
    behavior: 'auto',
  })
}
defineExpose({ scrollToBottom })

const curveQuery = (item: any) => {
  if (item.msgType === 4) {
    emit('curveQuery', item)
  }
}
</script>

<style lang="scss" scoped>
@use '../styles/hud-mixins' as m;

.key-information {
  width: 100%;
  height: 100%;

  .key-information-content {
    height: 100%;
    overflow: auto;
    @include m.hud-scrollbar;

    // 虚拟滚动 phantom：高度 = getTotalSize()，作为行的绝对定位坐标系
    .virtual-phantom {
      position: relative;
      width: 100%;
    }

    // 虚拟行：不设固定高度（动态测量依赖内容自然高度）；
    // flex 列布局将 .message-box 的 margin-top/bottom 包含进实测高度，避免行重叠
    .virtual-row {
      position: absolute;
      top: 0;
      left: 0;
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    .last-one {
      margin-bottom: 8px;
      &::before {
        display: none !important;
      }
    }
    .is-alarm {
      cursor: pointer;
      transition: background var(--hud-dur) var(--hud-ease);
      &:hover {
        background: rgba(0, 229, 255, 0.07);
      }
    }
  }
}
</style>

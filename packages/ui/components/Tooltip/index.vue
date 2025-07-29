<template>
  <div>
    <el-tooltip
      v-bind="$attrs"
      ref="tooltipRef"
      :append-to="appendTo"
      :effect="effect"
      :content="content"
      :raw-content="rawContent"
      :placement="placement"
      :fallback-placements="fallbackPlacements"
      :visible="visible"
      :disabled="disabled"
      :offset="offset"
      :transition="transition"
      :popper-options="popperOptions"
      :show-after="showAfter"
      :show-arrow="showArrow"
      :hide-after="hideAfter"
      :auto-close="autoClose"
      :popper-class="popperClass"
      :enterable="enterable"
      :teleported="teleported"
      :trigger="trigger"
      :virtual-triggering="virtualTriggering"
      :virtual-ref="virtualRef"
      :trigger-keys="triggerKeys"
      :persistent="persistent"
      :aria-label="ariaLabel"
      @update:visible="(val: boolean) => emit('update:visible', val)"
      @before-show="() => emit('before-show')"
      @before-hide="() => emit('before-hide')"
      @show="() => emit('show')"
      @hide="() => emit('hide')"
      @open="() => emit('open')"
      @close="() => emit('close')"
    >
      <slot></slot>
      <template #content>
        <slot name="content"></slot>
      </template>
    </el-tooltip>
  </div>
</template>
<script lang="ts" setup>
import { PropType, ref } from 'vue'

import { ElTooltip } from 'element-plus'

type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end'
type Effect = 'dark' | 'light'
type Trigger = 'hover' | 'click' | 'focus' | 'contextmenu'

// Props definition with the same API as el-tooltip
const props = defineProps({
  appendTo: {
    type: [String, Object] as PropType<string | HTMLElement>,
    default: undefined,
  },
  effect: {
    type: String as PropType<Effect>,
    default: 'dark',
  },
  content: {
    type: String,
    default: '',
  },
  rawContent: {
    type: Boolean,
    default: false,
  },
  placement: {
    type: String as PropType<Placement>,
    default: 'bottom',
  },
  fallbackPlacements: {
    type: Array as PropType<Placement[]>,
    default: () => [],
  },
  visible: {
    type: Boolean,
    default: undefined,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  offset: {
    type: Number,
    default: 12,
  },
  transition: {
    type: String,
    default: 'el-fade-in-linear',
  },
  popperOptions: {
    type: Object,
    default: () => ({}),
  },
  showAfter: {
    type: Number,
    default: 0,
  },
  showArrow: {
    type: Boolean,
    default: true,
  },
  hideAfter: {
    type: Number,
    default: 200,
  },
  autoClose: {
    type: Number,
    default: 0,
  },
  popperClass: {
    type: String,
    default: '',
  },
  enterable: {
    type: Boolean,
    default: true,
  },
  teleported: {
    type: Boolean,
    default: true,
  },
  trigger: {
    type: String as PropType<Trigger>,
    default: 'hover',
  },
  virtualTriggering: {
    type: Boolean,
    default: false,
  },
  virtualRef: {
    type: Object as PropType<HTMLElement>,
    default: undefined,
  },
  triggerKeys: {
    type: Array as PropType<string[]>,
    default: () => ['Enter', 'Space'],
  },
  persistent: {
    type: Boolean,
    default: true,
  },
  ariaLabel: {
    type: String,
    default: undefined,
  },
})

// Define emits with the same names as the original component
const emit = defineEmits([
  'update:visible',
  'before-show',
  'before-hide',
  'show',
  'hide',
  'open',
  'close',
])

// References to expose
const tooltipRef = ref<InstanceType<typeof ElTooltip> | null>(null)

// Expose the same methods as the original component
defineExpose({
  /**
   * El-popper component instance
   */
  popperRef: () => tooltipRef.value?.popperRef,

  /**
   * El-tooltip-content component instance
   */
  contentRef: () => tooltipRef.value?.contentRef,

  /**
   * Validate if the current focus event is triggered inside el-tooltip-content
   */
  isFocusInsideContent: () => tooltipRef.value?.isFocusInsideContent(),

  /**
   * Update el-popper component instance
   */
  updatePopper: () => tooltipRef.value?.updatePopper(),

  /**
   * Control el-tooltip display state with onOpen method
   */
  onOpen: () => tooltipRef.value?.onOpen(),

  /**
   * Control el-tooltip display state with onClose method
   */
  onClose: () => tooltipRef.value?.onClose(),

  /**
   * Hide method
   */
  hide: () => tooltipRef.value?.hide(),
})
</script>

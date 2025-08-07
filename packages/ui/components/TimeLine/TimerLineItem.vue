<template>
  <el-timeline-item
    :icon="activity.icon"
    :type="activity.type"
    :color="activity.color || props.color"
    :size="activity.size"
    :hollow="activity.hollow"
    :timestamp="activity.timestamp"
  >
    <slot></slot>
    <template #dot v-if="$slots.dot">
      <slot name="dot"></slot>
    </template>
  </el-timeline-item>
</template>

<script lang="ts" setup>
import { MoreFilled } from '@element-plus/icons-vue'

import { ElTimelineItem } from 'element-plus'
import type { TimelineItemProps } from 'element-plus'

interface ActivityType extends Partial<TimelineItemProps> {
  content: string
}

const props = withDefaults(
  defineProps<{
    activity?: ActivityType
    color?: string
    type?:
      | 'primary'
      | 'success'
      | 'warning'
      | 'danger'
      | 'info'
      | 'rejected'
      | ''
  }>(),
  {
    activity: () => ({
      content: 'Custom icon',
      timestamp: '2018-04-12 20:46',
      size: 'large',
      type: 'primary',
      icon: MoreFilled,
    }),
    color: () => '',
    type: '',
  }
)
</script>

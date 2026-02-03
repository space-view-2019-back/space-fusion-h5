<template>
  <component :is="compName" :data="data" />
</template>

<script setup lang="ts">
import { computed } from 'vue'

import FlowBranch from './FlowBranch.vue'
import FlowCard from './FlowCard.vue'
import FlowCondition from './FlowCondition.vue'
import FlowRoute from './FlowRoute.vue'

// Props
const props = defineProps<{
  data: any
}>()

// Computed
const compName = computed(() => {
  const type = props.data.type
  if (type === 'instruction') {
    return FlowCard
  } else if (type === 'filter') {
    return FlowCondition
  } else if (type === 'branch') {
    /* route内的children是横向排列，data.items至少两个 */
    return FlowRoute
  }
  return null
})
</script>

<style lang="scss" scoped></style>

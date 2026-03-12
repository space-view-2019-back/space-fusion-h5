<template>
  <div class="flow-editor-node branch">
    <div class="top-line-mask"></div>
    <div class="top-v-line"></div>
    <div class="nodes">
      <FlowCondition :data="data" />
      <FlowEditorNode
        v-for="item in data.children"
        :data="item"
        :key="item.fakeId"
      />
    </div>
    <div class="bottom-v-line"></div>
    <div class="bottom-line-mask"></div>
  </div>
</template>

<script setup lang="ts">
import FlowCondition from './FlowCondition.vue'
import FlowEditorNode from './FlowEditorNode.vue'

// Props
defineProps<{
  data: any
}>()
</script>

<style lang="scss" scoped></style>

<template>
  <div class="flow-editor-node branch" v-if="data?.children?.length">
    <div class="top-line-mask"></div>
    <div class="top-v-line"></div>
    <div class="nodes list-group group" :id="data.id">
      <FlowCardInBranch
        v-for="item in data?.children"
        :data="item"
        :branch-data="data"
        :key="item.fakeId"
        :class="'list-group-item-' + item.id"
      />
    </div>
    <div class="bottom-v-line"></div>
    <div class="bottom-line-mask"></div>
  </div>
</template>
<script setup lang="ts">
import FlowCardInBranch from './FlowCardInBranch.vue'

defineProps({
  data: { required: true, type: Object },
})
</script>
<style lang="scss" scoped></style>

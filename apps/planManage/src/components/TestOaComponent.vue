<template>
  <div class="test-oa-component">
    <h3>测试导入OA项目组件</h3>
    <OaAvatar label="测试" :size="40" />
  </div>
</template>

<script lang="ts" setup>
import OaAvatar from '@oa/components/Avatar.vue'
</script>

<style lang="scss" scoped>
.test-oa-component {
  padding: 20px;
}
</style>

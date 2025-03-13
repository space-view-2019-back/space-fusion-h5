<template>
  <el-timeline v-bind="$attrs">
    <slot></slot>
  </el-timeline>
</template>
<script setup lang="ts">
import { ElTimeline } from 'element-plus'
</script>

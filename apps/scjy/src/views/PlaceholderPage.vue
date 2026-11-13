<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const title = computed(() => (route.meta.title as string) || '功能页')
const desc = computed(() => (route.meta.desc as string) || '模拟占位页面，后续可接真实业务。')
</script>

<template>
  <div class="page-card box">
    <h2 class="page-title">{{ title }}</h2>
    <p class="muted">{{ desc }}</p>
    <el-empty description="前端演示 · 无后端接口" />
  </div>
</template>

<style scoped>
.box { min-height: 420px; }
</style>

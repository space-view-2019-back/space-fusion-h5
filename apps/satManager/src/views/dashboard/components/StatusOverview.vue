<template>
  <div class="overview">
    <div class="title">
      <div class="title-cn">状态总览</div>
      <div class="title-en">OVERVIEW</div>
    </div>
    <div class="panel-overview">
      <div class="panel" v-for="(item, index) in overview" :key="index">
        <div class="panel-text">{{ item.title }}</div>
        <span>{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    overview: any[]
  }>(),
  {
    overview: () => [],
  }
)
</script>

<style lang="scss" scoped>
@use '../styles/hud-mixins' as m;

.overview {
  @include m.hud-stat-row;

  // 状态着色：正常 / 警告 / 异常 / 故障 → 绿 / 黄 / 琥珀 / 红
  // color 落在 .panel：数字辉光与底部量规条经 currentColor 一并继承
  .panel-overview .panel {
    &:nth-child(1) {
      border-top-color: var(--hud-green);
      color: var(--hud-green);
    }
    &:nth-child(2) {
      border-top-color: var(--hud-yellow);
      color: var(--hud-yellow);
    }
    &:nth-child(3) {
      border-top-color: var(--hud-amber);
      color: var(--hud-amber);
    }
    &:nth-child(4) {
      border-top-color: var(--hud-red);
      color: var(--hud-red);
    }
  }
}
</style>

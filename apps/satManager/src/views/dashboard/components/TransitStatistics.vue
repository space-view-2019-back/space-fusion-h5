<template>
  <div class="transit-statistics">
    <div class="title">
      <div class="title-cn">过境统计</div>
      <div class="title-en">STATISTICS</div>
    </div>
    <div class="panel-overview">
      <div class="panel" v-for="(item, index) in statistics" :key="index">
        <div class="panel-text">{{ item.title }}</div>
        <span>{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    statistics: any[]
  }>(),
  {
    statistics: () => [],
  }
)
</script>

<style lang="scss" scoped>
@use '../styles/hud-mixins' as m;

.transit-statistics {
  @include m.hud-stat-row;

  // 状态着色：已过境 / 过境中 / 即将过境 / 未过境 → 灰蓝 / 青(呼吸) / 琥珀 / 暗蓝
  // color 落在 .panel：数字辉光与底部量规条经 currentColor 一并继承
  .panel-overview .panel {
    &:nth-child(1) {
      border-top-color: var(--hud-text-mid);
      color: var(--hud-text-mid);
    }
    &:nth-child(2) {
      border-top-color: var(--hud-cyan);
      color: var(--hud-cyan);

      span {
        // 过境中计数随活跃状态呼吸
        animation: hud-breathe 2.4s ease-in-out infinite;
      }
    }
    &:nth-child(3) {
      border-top-color: var(--hud-amber);
      color: var(--hud-amber);
    }
    &:nth-child(4) {
      border-top-color: var(--hud-text-low);
      color: var(--hud-text-low);
    }
  }
}
</style>

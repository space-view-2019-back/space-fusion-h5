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
.transit-statistics {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 8px 8px 0;
  width: calc(100% - 16px);
  height: 76px;
  .title {
    width: 58px;
    height: 48px;
    .title-cn {
      color: #fff;
      font-size: 14px;
      line-height: 20px;
      padding-bottom: 4px;
      border-bottom: 1px solid rgba($color: #ffffff, $alpha: 0.3);
    }
    .title-en {
      color: #7f7f7f;
      font-size: 12px;
      transform: scale(0.8);
      transform-origin: left center;
      margin-left: 2px;
      margin-top: 2px;
    }
  }

  .panel-overview {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    margin-left: 22px;
    .panel {
      width: 48px;
      height: 48px;
      margin-bottom: 10px;
      background-color: rgba($color: #ffffff, $alpha: 0.08);
      color: #fff;
      .panel-text {
        margin-top: 6px;
        font-size: 12px;
        line-height: 14px;
        color: #a1a1a1;
        transform: scale(0.8);
      }
      span {
        font-size: 18px;
      }
    }
  }
}
</style>

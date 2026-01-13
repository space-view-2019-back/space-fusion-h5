<template>
  <div class="title-box">
    <div class="title-box-content">
      <svg-icon :icon-class="iconUrl" size="24" color="#c7c5c5" />
      <div class="title-text">
        <span class="title-cn">{{ titleCn }}</span>
        <span class="title-en" v-if="titleEn.length > 0">{{ titleEn }}</span>
      </div>
      <slot></slot>
    </div>
    <div class="bottom-start"></div>
    <div class="bottom-center"></div>
    <div class="bottom-end"></div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    iconUrl: string
    titleCn: string
    titleEn: string
  }>(),
  {
    iconUrl: '',
    titleCn: '',
    titleEn: '',
  }
)
</script>

<style lang="scss" scoped>
.title-box {
  position: relative;
  width: 100%;
  height: 40px;
  padding-top: 3px;
  .title-box-content {
    position: relative;
    display: flex;
    height: 100%;
    margin-left: 16px;
    color: #fff;
    .svg-icon {
      padding: 6px;
      border-radius: 4px;
      background-color: #2a2a2a;
    }
    .title-text {
      height: 32px;
      padding: 1px 0;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: center;
      left: 12px;
      top: -2px;
    }
    .title-cn {
      font-size: 16px;
      line-height: 24px;
    }
    .title-en {
      font-size: 12px;
      line-height: 12px;
      color: #727272;
    }
  }
  .bottom-start {
    position: absolute;
    left: 0;
    bottom: -1px;
    width: 50px;
    height: 2px;
    background-color: #c7c5c5;
  }
  .bottom-center {
    position: absolute;
    left: 34;
    bottom: 0;
    width: calc(100% - 13px - 2px);
    height: 1px;
    background-color: rgba($color: #fff, $alpha: 0.5);
  }
  .bottom-end {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 13px;
    height: 1px;
    background-color: #60f1ec;
  }
}
</style>

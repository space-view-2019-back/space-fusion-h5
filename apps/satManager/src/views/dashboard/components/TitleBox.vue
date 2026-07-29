<template>
  <div class="title-box">
    <div class="title-box-content">
      <svg-icon :icon-class="iconUrl" size="24" />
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
  font-family: var(--hud-font-body);

  .title-box-content {
    position: relative;
    display: flex;
    align-items: center;
    height: 100%;
    margin-left: 10px;
    color: var(--hud-text-hi);

    // 图标背后的慢速轨道虚线环（transform-only，14s 自转）
    &::before {
      content: '';
      position: absolute;
      left: -4px;
      top: 50%;
      width: 32px;
      height: 32px;
      margin-top: -16px;
      border: 1px dashed rgba(0, 229, 255, 0.26);
      border-radius: 50%;
      animation: hud-spin 14s linear infinite;
      pointer-events: none;
    }

    // 图标方砖：青色渐变底 + hairline
    .svg-icon {
      padding: 6px;
      border-radius: 2px;
      background: linear-gradient(
        165deg,
        rgba(0, 229, 255, 0.14),
        rgba(0, 229, 255, 0.03)
      );
      border: 1px solid var(--hud-line);
      color: var(--hud-cyan) !important;
    }

    .title-text {
      height: 32px;
      padding: 1px 0;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: center;
      left: 12px;
      top: -1px;
    }

    .title-cn {
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 2px;
      line-height: 22px;
      color: var(--hud-text-hi);
    }

    // 英文小标：等宽 + 大字距 + 全大写
    .title-en {
      font-size: 9px;
      line-height: 12px;
      font-family: var(--hud-font-mono);
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: var(--hud-text-low);
    }
  }

  // 底线：青色亮段呼吸 + 渐隐 hairline
  .bottom-start {
    position: absolute;
    left: 0;
    bottom: -1px;
    width: 40px;
    height: 2px;
    background: var(--hud-cyan);
    box-shadow: 0 0 8px var(--hud-cyan);
    animation: hud-breathe 3.2s ease-in-out infinite;
    z-index: 1;
  }

  .bottom-center {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 1px;
    background: linear-gradient(
      90deg,
      var(--hud-line-strong),
      var(--hud-line) 40%,
      transparent
    );
  }

  .bottom-end {
    display: none;
  }
}
</style>

<template>
  <div class="message-box">
    <div class="time">{{ keyInformation.insertTime }}</div>
    <div class="message-preview" v-html="renderedHtml"></div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    keyInformation: any
    renderedHtml?: string
  }>(),
  {
    keyInformation: () => ({
      insertTime: '',
      title: '',
      content: '',
      message: '',
    }),
    renderedHtml: '',
  }
)
</script>

<style lang="scss" scoped>
.message-box {
  position: relative;
  padding-left: 33px;
  padding-right: 8px;
  color: var(--hud-text-hi);
  margin-top: 6px;
  border-radius: 2px;
  transition: background var(--hud-dur) var(--hud-ease);

  // 告警条目（msgType === 4）：红色刻度 + 微警情底色
  &.is-alarm {
    background: linear-gradient(
      90deg,
      rgba(255, 92, 106, 0.07),
      transparent 55%
    );

    .time {
      color: var(--hud-red);

      &::before {
        background: var(--hud-red);
        box-shadow: 0 0 6px var(--hud-red);
      }
    }
  }

  // 时间轴竖线：青色渐隐
  &::before {
    position: absolute;
    content: '';
    left: 8px;
    top: 8px;
    height: calc(100% - 8px);
    width: 1px;
    background: linear-gradient(
      180deg,
      var(--hud-line-strong),
      rgba(0, 229, 255, 0.05)
    );
  }

  .time {
    position: relative;
    height: 0;
    color: var(--hud-cyan);
    font-family: var(--hud-font-mono);
    font-size: 10px;
    letter-spacing: 1px;
    margin-top: 12px;

    // 发光刻度短横
    &::before {
      position: absolute;
      content: '';
      left: -25px;
      top: 8px;
      width: 13px;
      height: 2px;
      background: var(--hud-cyan);
      box-shadow: 0 0 6px var(--hud-cyan);
    }
  }

  .message-preview {
    color: var(--hud-text-mid);
    font-size: 12px;
    line-height: 1.6;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
}
:deep(.vditor-reset) {
  color: var(--hud-text-mid) !important;
  font-size: 12px !important;
  background-color: transparent !important;
  padding: 0 !important;
  line-height: 1.6;

  p {
    margin-bottom: 0px !important;
    &:last-child {
      margin-bottom: 0;
    }
  }

  a {
    color: var(--hud-cyan) !important;
  }

  code {
    background-color: var(--hud-surface-2);
    padding: 2px 4px;
    border-radius: 2px;
  }

  blockquote {
    border-left: 2px solid var(--hud-line-strong);
  }

  pre {
    background-color: rgba(0, 229, 255, 0.04);
    padding: 8px;
    border-radius: 2px;
    overflow-x: auto;
  }
}
</style>

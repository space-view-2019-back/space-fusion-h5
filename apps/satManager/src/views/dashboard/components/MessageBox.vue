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
  color: #fff;
  margin-top: 6px;

  &::before {
    position: absolute;
    content: '';
    left: 8px;
    top: 8px;
    height: calc(100% - 8px);
    width: 1px;
    background: #5d5d5d;
  }

  .time {
    position: relative;
    height: 0;
    color: #fff;
    font-size: 12px;
    margin-top: 12px;

    &::before {
      position: absolute;
      content: '';
      left: -25px;
      top: 8px;
      width: 13px;
      height: 2px;
      background: #6dffe9;
    }
  }

  .message-preview {
    color: #ffffff99;
    font-size: 12px;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
}
:deep(.vditor-reset) {
  color: #ffffff99 !important;
  font-size: 12px !important;
  background-color: transparent !important;
  padding: 0 !important;
  line-height: 1.5;

  p {
    margin-bottom: 0px !important;
    &:last-child {
      margin-bottom: 0;
    }
  }

  a {
    color: #6dffe9 !important;
  }

  code {
    background-color: rgba(255, 255, 255, 0.1);
    padding: 2px 4px;
    border-radius: 3px;
  }

  pre {
    background-color: rgba(255, 255, 255, 0.05);
    padding: 8px;
    border-radius: 4px;
    overflow-x: auto;
  }
}
</style>

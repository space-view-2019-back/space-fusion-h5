<template>
  <div class="message-box">
    <div class="time">{{ keyInformation.insertTime }}</div>
    <pre>
      <div class="message" v-html="getHtml(keyInformation.content)"></div>
    </pre>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    keyInformation: any
  }>(),
  {
    keyInformation: () => ({
      insertTime: '',
      title: '',
      message: '',
    }),
  }
)

const getHtml = (content: string) => {
  const html = content.replace(/\n\n|\r\n\r\n/g, '\r\n')
  return html
}
</script>

<style lang="scss" scoped>
.message-box {
  position: relative;
  padding-left: 33px;
  padding-right: 8px;
  color: #fff;
  margin-top: 12px;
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
      height: 4px;
      background: #6dffe9;
    }
  }
  pre {
    margin: 0;
    white-space: pre-wrap; /* 保留换行符但允许自动换行 */
    word-wrap: break-word; /* 允许在单词内换行 */
    overflow-wrap: break-word; /* 现代浏览器推荐使用 */
  }
  .title,
  .message {
    color: #ffffff99;
    font-size: 12px;
    word-wrap: break-word; /* 允许在单词内换行 */
    overflow-wrap: break-word; /* 现代浏览器推荐使用 */
    white-space: pre-wrap; /* 保留换行符但允许自动换行 */
  }
}
</style>

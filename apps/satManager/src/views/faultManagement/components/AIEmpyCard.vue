<template>
  <div
    class="flex h-full max-w-[800px] min-w-[500px] items-center rounded-lg p-2"
  >
    <div
      class="flex h-[84px] w-full items-center justify-center gap-4 rounded-lg bg-(--bg-page) p-2"
    >
      <!-- 左侧图片 -->
      <img class="w-[62px]" :src="chatbot" alt="" />
      <!-- 右侧 -->
      <span>暂无推荐信息</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import chatbot from '@/assets/images/chatbot.png'
</script>

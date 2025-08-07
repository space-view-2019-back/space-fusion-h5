<template>
  <div
    class="mt-[52px] h-[84px] max-w-[800px] min-w-[500px] rounded-lg bg-(--bg-page) p-2"
  >
    <div
      class="flex h-full w-full items-center justify-center gap-4 rounded-lg bg-(--fill-dark) p-2"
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

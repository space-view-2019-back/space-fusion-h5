<!--
  ShinyText 组件 - 闪光文字动画效果
  来源：https://vue-bits.dev/text-animations/shiny-text
  
  功能：为文字添加闪光动画效果，通过CSS渐变和动画实现
  参数：
  - text: 要显示的文字内容
  - disabled: 是否禁用动画效果
  - speed: 动画速度（秒）
  - className: 自定义CSS类名
-->
<script setup lang="ts">
import { computed } from 'vue'

interface ShinyTextProps {
  text: string
  disabled?: boolean
  speed?: number
  className?: string
}

// 组件属性定义，设置默认值
const props = withDefaults(defineProps<ShinyTextProps>(), {
  text: '',
  disabled: false,
  speed: 5,
  className: '',
})

// 计算动画持续时间，将数字转换为CSS时间格式
const animationDuration = computed(() => `${props.speed}s`)
</script>

<template>
  <!-- 闪光文字容器 -->
  <div
    :class="`inline-block bg-clip-text text-[#b5b5b5a4] ${!props.disabled ? 'animate-shine' : ''} ${props.className}`"
    :style="{
      // 创建线性渐变背景，实现闪光效果
      backgroundImage:
        'linear-gradient(120deg, rgba(255, 255, 255, 0) 60%, rgba(255, 255, 255, 0.8) 70%, rgba(255, 255, 255, 0) 80%)',
      // 设置背景大小为200%，为动画提供移动空间
      backgroundSize: '200% 100%',
      // 使用Webkit前缀确保浏览器兼容性
      WebkitBackgroundClip: 'text',
      // 动态设置动画持续时间
      animationDuration: animationDuration,
    }"
  >
    {{ props.text }}
  </div>
</template>

<style scoped>
/* 闪光动画关键帧定义 */
@keyframes shine {
  /* 动画开始：背景位置在右侧（100%） */
  0% {
    background-position: 100%;
  }
  /* 动画结束：背景位置移动到左侧（-100%） */
  100% {
    background-position: -100%;
  }
}

/* 闪光动画类，应用无限循环的线性动画 */
.animate-shine {
  animation: shine 5s linear infinite;
}
</style>

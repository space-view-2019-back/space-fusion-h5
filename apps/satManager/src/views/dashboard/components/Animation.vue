<template>
  <div>
    <div id="custom-animation">
      <div id="custom-pointer" :class="{ 'is-dragging': isDragging }"></div>
      <div class="earth">
        <div class="earth-wrapper">
          <div class="ratate-earth"></div>
          <div class="pause">
            <el-button link v-if="isPaused" @click="pauseAnimation(false)">
              <svg-icon icon-class="play-screen" />
            </el-button>
            <el-button v-else link @click="pauseAnimation(true)">
              <svg-icon icon-class="pause-screen" />
            </el-button>
          </div>
        </div>
      </div>
      <div class="arc"></div>
      <div class="speed">{{ multiplier }} X</div>
      <div class="date-time">
        <p>{{ dateTime[0] }}</p>
        <p>{{ dateTime[1] }}</p>
      </div>
      <!-- 渐变线 -->
      <div class="gradient-line"></div>
      <!-- 左上角重置按钮 -->
      <div class="reset-btn">
        <el-button link @click="resetAnimation">
          <svg-icon icon-class="reset" />
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'

interface Props {
  isPaused?: boolean
  dateTime?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  isPaused: false,
  dateTime: () => ['', ''],
})

const emit = defineEmits<{
  updateMultiplier: [value: number]
  resetTime: []
  pauseAnimation: [status: boolean]
}>()

const isDragging = ref(false)
const lastAngle = ref(-Math.PI / 2)
const multiplier = ref(1)

let animation: HTMLElement | null = null
let pointer: HTMLElement | null = null

watch(
  () => props.isPaused,
  (newVal) => {
    const ratateEarth = document.querySelector('.ratate-earth') as HTMLElement
    if (ratateEarth) {
      ratateEarth.style.animationPlayState = newVal ? 'paused' : 'running'
    }
  }
)

const resetAnimation = () => {
  lastAngle.value = -Math.PI / 2
  multiplier.value = 1
  initializePointer()
  // 还原transform属性
  if (pointer) {
    pointer.style.transform = `rotate(0)`
    pointer.style.transformOrigin = `50% 100%`
  }
  emit('updateMultiplier', multiplier.value)
  emit('resetTime')
}

const initAnimation = () => {
  animation = document.getElementById('custom-animation')
  pointer = document.getElementById('custom-pointer')

  if (!animation || !pointer) return

  pointer.addEventListener('mousedown', (e) => {
    e.preventDefault()
    isDragging.value = true
  })

  document.addEventListener('mousemove', (e) => {
    if (isDragging.value) {
      movePointer(e.clientX, e.clientY)
      document.body.style.cursor = 'pointer'
    }
  })
  document.addEventListener('mouseup', () => {
    isDragging.value = false
    document.body.style.cursor = 'default'
  })
}

const movePointer = (x: number, y: number) => {
  if (!animation || !pointer) return

  const animationRect = animation.getBoundingClientRect()
  const centerX = animationRect.left + animationRect.width / 2
  const centerY = animationRect.top + animationRect.height / 2
  const radius = animationRect.width / 2

  let angle = Math.atan2(y - centerY, x - centerX)
  if (angle > 0 && angle < Math.PI / 2) {
    angle = 0
  }
  if ((angle < Math.PI && angle > Math.PI / 2) || angle === Math.PI) {
    angle = -Math.PI
  }
  // 不允许突变
  if (Math.abs(lastAngle.value - angle) > Math.PI / 2) return
  let distance = (angle + Math.PI / 2) * 1

  pointer.style.transform = `rotate(${((angle + Math.PI / 2) * 180) / Math.PI}deg)`
  pointer.style.transformOrigin = `50% ${100 - Math.abs(distance) * 80}%`

  // 计算速率
  computedMultiplier(angle)
  const smallCircleX =
    centerX +
    radius * Math.cos(angle) -
    pointer.offsetWidth / 2 -
    animationRect.left +
    distance
  const pointerCircleY =
    centerY +
    radius * Math.sin(angle) -
    pointer.offsetHeight / 2 -
    animationRect.top
  lastAngle.value = angle
  pointer.style.left = `${smallCircleX}px`
  pointer.style.top = `${pointerCircleY}px`
}

// 根据角度计算位置
const movePointerByAngle = (angle: number) => {
  if (!animation || !pointer) return

  const animationRect = animation.getBoundingClientRect()
  const centerX = animationRect.left + animationRect.width / 2
  const centerY = animationRect.top + animationRect.height / 2
  const radius = animationRect.width / 2
  pointer.style.transform = `rotate(${((angle + Math.PI / 2) * 180) / Math.PI}deg)`
  let distance = (angle + Math.PI / 2) * 1
  pointer.style.transformOrigin = `50% ${100 - Math.abs(distance) * 80}%`
  const smallCircleX =
    centerX +
    radius * Math.cos(angle) -
    pointer.offsetWidth / 2 -
    animationRect.left +
    distance
  const pointerCircleY =
    centerY +
    radius * Math.sin(angle) -
    pointer.offsetHeight / 2 -
    animationRect.top
  lastAngle.value = angle
  pointer.style.left = `${smallCircleX}px`
  pointer.style.top = `${pointerCircleY}px`
}

const computedMultiplier = (angle: number) => {
  let normalizedAngle = ((angle + Math.PI / 2) * 180) / Math.PI
  // 确保角度在给定的范围内
  if (normalizedAngle < -90 || normalizedAngle > 90) {
    console.error('角度必须在[-90, 90]范围内')
    return
  }

  // 根据角度的平方来调整速度，确保在-10到10度内变化较慢
  const factor = Math.pow(normalizedAngle / 90, 2)
  const speed = factor * 10000 * Math.sign(normalizedAngle)
  // 在-10到10度之间时，调整精度
  if (Math.abs(normalizedAngle) <= 10) {
    multiplier.value = parseFloat((1 + (speed - 1) / 10).toFixed(1))
  } else if (Math.abs(normalizedAngle) <= 20) {
    multiplier.value = Math.round(speed / 8)
  } else if (Math.abs(normalizedAngle) <= 45) {
    multiplier.value = Math.round(speed / 6)
  } else if (Math.abs(normalizedAngle) <= 60) {
    multiplier.value = Math.round(speed / 4 / 5) * 5
  } else if (Math.abs(normalizedAngle) <= 75) {
    multiplier.value = Math.round(speed / 2 / 10) * 10
  } else {
    multiplier.value = Math.round(speed / 50) * 50
  }
  emit('updateMultiplier', multiplier.value)
}

const initializePointer = () => {
  if (!animation || !pointer) return

  // 这里设置小圆相对于大圆的初始位置
  const smallCircleX = animation.offsetWidth / 2 - pointer.offsetWidth / 2 // 大圆中心 - 小圆宽度的一半
  const pointerCircleY = 0 - pointer.offsetHeight / 2 // 大圆顶部 - 小圆高度的一半

  pointer.style.left = `${smallCircleX}px`
  // 小圆的top属性需要微调以确保它在大圆的边界上，而不是完全在外部或内部
  pointer.style.top = `${pointerCircleY}px`
}

const pauseAnimation = (status: boolean) => {
  emit('pauseAnimation', status)
}

onMounted(() => {
  nextTick(() => {
    initAnimation()
    initializePointer()
    window.onresize = () => {
      movePointerByAngle(lastAngle.value)
    }
  })
})
</script>

<style lang="scss" scoped>
#custom-animation {
  position: relative;
  width: 90px;
  height: 90px;
  border-radius: 50%;
  margin: 10px 0 0 20px;
  #custom-pointer {
    position: absolute;
    width: 2px;
    height: 8px;
    background-color: #00c2c2;
    cursor: grab;
    z-index: 1;
    &:after {
      content: '';
      position: relative;
      display: block;
      top: -2px;
      left: -3px;
      width: 7px;
      height: 10px;
    }
  }
  .is-dragging {
    cursor: pointer !important;
  }
  .speed,
  .date-time {
    display: inline-block;
    position: absolute;
    left: 110px;
    bottom: 42px;
    line-height: 14px;
    height: 14px;
    padding: 0 4px;
    font-size: 12px;
    // 文字不换行
    white-space: nowrap;
    transform: scale(0.85);
    color: #fff;
    background-color: #6d6e70;
    border-radius: 2px;
    // 禁止文字被选中
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
  }
  .date-time {
    left: 100px;
    bottom: 12px;
    height: 28px;
    background-color: initial;
    p:last-child {
      text-align: center;
    }
  }
  .gradient-line {
    position: absolute;
    right: -90px;
    bottom: 40px;
    width: 70px;
    height: 1px;
    // background: #6d6e70;
    background-image: linear-gradient(to right, #31333a, #5c5c5c);
  }
  .reset-btn {
    position: absolute;
    left: -14px;
    top: -12px;
    .el-button {
      padding: 0;
      .svg-icon {
        width: 28px !important;
        height: 28px !important;
      }
      &:hover {
        transform: scale(1.1);
      }
    }
  }
  @keyframes rotation {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
  @-webkit-keyframes rotation {
    from {
      -webkit-transform: rotate(0deg);
    }
    to {
      -webkit-transform: rotate(360deg);
    }
  }
  .earth {
    position: absolute;
    left: 50%;
    bottom: -8px;
    transform: translateX(-50%);
    width: 106px;
    height: 106px;
    .earth-wrapper {
      width: 100%;
      height: 100%;
      position: relative;
      .ratate-earth {
        width: 100%;
        height: 100%;
        background: url('@/assets/images/bigScreen/earth.png') no-repeat 0;
        background-size: cover;
        animation: rotation 30s linear infinite;
        -moz-animation: rotation 30s linear infinite;
        -webkit-animation: rotation 30s linear infinite;
        -o-animation: rotation 30s linear infinite;
      }
      .pause {
        display: none;
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        z-index: 1;
        .svg-icon {
          width: 26px !important;
          height: 26px !important;
          opacity: 0.6;
        }
      }
      &:hover .pause {
        display: block;
      }
    }
  }
  .arc {
    position: absolute;
    left: 50%;
    top: -6px;
    transform: translateX(-50%);
    width: 130px;
    height: 56px;
    background: url('@/assets/images/bigScreen/Group172.png') no-repeat 0;
    background-size: contain;
    background-repeat: no-repeat;
    pointer-events: none;
  }
}
</style>

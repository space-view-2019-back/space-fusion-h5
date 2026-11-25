<template>
  <div class="learning-container" :class="{ 'is-mobile': isMobile }">
    <div class="play-container">
      <!-- 顶部控制栏 -->
      <div
        class="mb-4 flex items-center justify-between"
        :class="{ 'flex-wrap gap-2': isMobile }"
      >
        <Button
          v-if="!currentTraining.isFromDingtalk"
          type="primary"
          @click="handleBack"
          :icon="ArrowLeft"
          :size="isMobile ? 'small' : 'default'"
        >
          {{ isMobile ? '返回' : '返回' }}
        </Button>
        <div class="ml-auto flex flex-wrap items-center gap-2">
          <Tag
            :type="
              currentChapter?.contentStatus == ContentStatusEnum.ING
                ? 'primary'
                : 'success'
            "
          >
            <span>
              {{
                currentChapter?.contentStatus == ContentStatusEnum.ING
                  ? '进行中'
                  : '已完成'
              }}
            </span>
          </Tag>
          <div
            v-if="
              !isVideo &&
              loading &&
              currentPngIndex === (currentChapter?.filePath?.length ?? 0) - 1
            "
            :class="isMobile ? 'text-xs' : 'ml-2 w-[100px]'"
            class="text-center"
          >
            <el-icon class="is-loading">
              <Loading />
            </el-icon>
            {{ isMobile ? '上传中' : '等待课时上传中' }}
          </div>
          <div
            :class="isMobile ? 'text-xs' : 'ml-2 min-w-[100px]'"
            class="text-center"
            v-if="currentChapter?.contentType == 0"
          >
            <span class="text-sm">
              {{ (currentPngIndex ?? 0) + 1 }}
            </span>
            <span class="text-sm text-(--text-regular)">
              / {{ currentChapter.durationSeconds }} 页
            </span>
          </div>
        </div>
      </div>

      <!-- 视频播放器 -->
      <video
        v-if="isVideo"
        ref="videoPlayer"
        class="video-player"
        controls
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        :src="currentMediaUrl"
        @timeupdate="onTimeUpdate"
      ></video>

      <!-- 添加自定义进度条 -->
      <div v-if="isVideo" class="video-progress">
        <div class="time-display">
          <span class="current-time">{{ formatVideoTime(currentTime) }}</span>
          <span class="separator">/</span>
          <span class="total-time">{{ formatVideoTime(duration) }}</span>
        </div>
        <el-slider
          v-model="currentTime"
          :max="duration"
          :format-tooltip="formatVideoTime"
          :disabled="true"
          class="progress-slider"
        />
      </div>

      <!-- 图片垂直滚动列表 -->
      <div v-else class="image-scroll-container" ref="scrollContainer">
        <div class="image-scroll-content">
          <div
            v-for="(img, index) in currentChapter?.filePath"
            :key="index"
            class="image-item"
          >
            <img :src="img" class="scroll-image" />
          </div>
        </div>
      </div>
    </div>

    <!-- 课程章节列表 -->
    <div
      class="course-info"
      :class="{ 'mobile-drawer': isMobile && !showChapterList }"
    >
      <!-- 移动端展开/收起按钮 -->
      <div
        v-if="isMobile"
        class="mobile-toggle-btn"
        @click="showChapterList = !showChapterList"
      >
        <el-icon :size="16">
          <ArrowDown v-if="showChapterList" />
          <ArrowUp v-else />
        </el-icon>
        <span class="ml-2">
          {{ showChapterList ? '收起章节' : '展开章节' }}
        </span>
      </div>
      <div class="chapter-list" v-show="!isMobile || showChapterList">
        <div
          v-for="(course, i) in currentTraining.courseVOS"
          :key="course.courseId"
          :class="[
            'chapter-item',
            { active: currentContentId === getActiveCourse(course) },
          ]"
        >
          <!-- 章节标题 -->
          <div class="flex h-[28px] items-center justify-between gap-4 text-sm">
            <div>第 {{ i + 1 }} 章</div>
            <div class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">
              {{ course.courseTitle }}
            </div>
            <div
              class="relative flex h-full translate-y-[-2px] items-center"
              v-if="course.courseStatus === ContentStatusEnum.END"
            >
              <svg-icon
                icon-class="end"
                size="32"
                color="var(--success-color)"
              />
            </div>
          </div>
          <!-- 课程标题 -->
          <div
            v-for="(content, j) in course.courseContents"
            :key="content.contentId"
            class="relative ml-6 flex cursor-pointer items-center gap-2 pt-1"
          >
            <div
              class="flex-1 overflow-hidden text-sm text-ellipsis whitespace-nowrap transition-all duration-300 hover:scale-[1.01]"
              :class="{
                'text-(--primary-color)':
                  currentContentId === content.contentId,
              }"
              @click="switchChapter(content.contentId)"
            >
              {{ j + 1 }}. {{ content.contentTitle }}
            </div>
            <div class="mr-8 ml-auto whitespace-nowrap">
              {{ formatTime(content.durationSeconds, content.contentType) }}
            </div>
            <div class="absolute top-1/2 right-2 h-[14px] -translate-y-1/2">
              <el-icon
                size="14"
                v-if="content.contentStatus === ContentStatusEnum.END"
                color="var(--success-color)"
              >
                <SuccessFilled />
              </el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Loading,
  SuccessFilled,
} from '@element-plus/icons-vue'
import {
  ContentStatusEnum,
  ContentTypeEnum,
  PlayCourseContentVO,
  PlayCourseVO,
  TransCodingStatusEnum,
} from '@oa/api/course'
import { PlayTrainingVO } from '@oa/api/training'
import { useAppStore } from '@oa/store'
import { debounce } from 'lodash-es'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  watchEffect,
} from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { getToken } from '@monorepo/auth'
import { Button, Tag } from '@monorepo/ui'
import { isIPAddress, sleep } from '@monorepo/utils'

const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)
const showChapterList = ref(false) // 移动端章节列表显示状态

const props = defineProps({
  currentTraining: {
    type: Object as () => PlayTrainingVO,
    required: true,
  },
})

const emit = defineEmits(['toCourse'])

// 当前播放内容的索引
const currentContentId = ref('')
currentContentId.value =
  props.currentTraining.courseVOS?.[0]?.courseContents?.[0]?.contentId || ''
const collapseValue = ref<string[]>([
  props.currentTraining.courseVOS?.[0]?.courseId || '',
])
// 当前正在播放的章节
const currentChapter = ref<PlayCourseContentVO | null>(null)

const getActiveCourse = (course: PlayCourseVO) => {
  return course.courseContents.find(
    (e) => e.contentId === currentContentId.value
  )?.contentId
}

// 初始化章节数据
const initChapterData = async () => {
  updateCurrentChapter()
  if (isVideo.value) {
    nextTick(() => {
      initVideoData()
    })
  } else {
    await initDocumentData()
  }
}

const updateCurrentChapter = () => {
  props.currentTraining.courseVOS?.find((item) => {
    if (item.courseContents.length > 0) {
      currentChapter.value =
        item.courseContents.find(
          (e) => e.contentId === currentContentId.value
        ) || null
    }
    return currentChapter.value
  })
}

// 每页最短观看时间(ms)
const minWatchTime = 200
const loading = ref(false)

/**
 * 初始化文档数据
 */
const initDocumentData = async () => {
  await sleep(600)
  // 初始化文档滚动事件
  scrollContainer.value?.removeEventListener('scroll', onScroll)
  scrollContainer.value?.addEventListener('scroll', onScroll)

  currentPngIndex.value = null

  scrollContainer.value?.scrollTo({
    top: 0,
    behavior: 'instant',
  })

  // 等待DOM渲染完成后检查是否需要初始化滚动事件
  await nextTick()

  let totalPages = currentChapter.value?.filePath?.length ?? 0
  // 检查内容高度是否大于容器高度，只有需要滚动时才添加滚动事件
  const container = scrollContainer.value
  if (container) {
    const scrollContent = container.querySelector(
      '.image-scroll-content'
    ) as HTMLElement
    const contentHeight = scrollContent?.scrollHeight || 0
    const containerHeight = container.clientHeight
    // 小于的时候没有滚动事件，所以需要加1，也就是说把最后一页也直接发送websocket信息
    if (contentHeight <= containerHeight + 30) {
      // totalPages += 1
      currentPngIndex.value = totalPages - 1
      console.log('totalPages', totalPages)
    }
  }

  // 如果当前章节不是完成状态
  if (currentChapter.value?.contentStatus !== ContentStatusEnum.END) {
    loading.value = true
    let currentPage = 1
    const intervalId = setInterval(() => {
      if (currentPage < totalPages) {
        websocket.value?.send(
          JSON.stringify({ type: 'data', data: currentPage })
        )
        console.log('发送消息给后端', currentPage)
        currentPage++
      } else {
        clearInterval(intervalId)
        loading.value = false
      }
    }, minWatchTime)
  }

  /**
   * 下面是自动滚动到上次观看位置的代码，暂时注释掉
   */
  // const lastPositionSeconds = currentChapter.value?.lastPositionSeconds ?? 0
  // if (
  //   lastPositionSeconds &&
  //   currentChapter.value?.contentStatus === ContentStatusEnum.ING
  // ) {
  //   currentPngIndex.value = Math.max(lastPositionSeconds - 1, 0)
  //   // 等待DOM更新完成
  //   // 获取对应索引的图片元素
  //   const images = scrollContainer.value?.getElementsByClassName('image-item')
  //   if (images && images[currentPngIndex.value]) {
  //     const targetImage = images[currentPngIndex.value] as HTMLElement
  //     // 滚动到图片顶部位置
  //     scrollContainer.value?.scrollTo({
  //       top: targetImage.offsetTop,
  //       behavior: 'instant',
  //     })
  //     ElMessage.success('已自动滚动到上次观看位置')
  //   }
  // } else {
  //   // 如果当前章节没有上次观看位置，则滚动到顶部
  //   scrollContainer.value?.scrollTo({
  //     top: 0,
  //     behavior: 'instant',
  //   })
  // }
}

/**
 * 初始化视频数据
 */
const initVideoData = async () => {
  if (!videoPlayer.value) {
    return
  }
  setTimeout(() => {
    duration.value = Math.floor(videoPlayer.value?.duration ?? 0)
  }, 300)
  const lastPositionSeconds = currentChapter.value?.lastPositionSeconds ?? 0
  if (
    lastPositionSeconds &&
    currentChapter.value?.contentStatus === ContentStatusEnum.ING
  ) {
    videoPlayer.value!.currentTime = Math.max(lastPositionSeconds - 2, 0)
    ElMessage.success('视频已自动播放到上次观看位置')
  }
}

// 判断当前内容是否为视频
const isVideo = computed(() => {
  return currentChapter.value?.contentType === ContentTypeEnum.VIDEO
})

// 获取当前媒体URL
const currentMediaUrl = computed(() => {
  if (currentChapter.value?.contentType === ContentTypeEnum.PPT) {
    return ''
  }
  return currentChapter.value?.filePath?.[0]
  // return 'http://devimages.apple.com.edgekey.net/streaming/examples/bipbop_4x3/gear2/prog_index.m3u8'
})

// 视频播放器引用
const videoPlayer = ref<HTMLVideoElement | null>(null)

const currentTime = ref(0)
const duration = ref(0)

/**
 * 格式化视频时间显示
 */
const formatVideoTime = (time: number) => {
  const minutes = Math.floor(time / 60)
  const seconds = Math.floor(time % 60)
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

/**
 * 视频时间更新事件
 */
const onTimeUpdate = () => {
  if (!videoPlayer.value) {
    return
  }
  const _currentTime = Math.floor(videoPlayer.value.currentTime)
  if (
    _currentTime !== currentTime.value &&
    websocket.value &&
    currentChapter.value?.contentStatus === ContentStatusEnum.ING
  ) {
    // 发送消息给后端
    websocket.value.send(JSON.stringify({ type: 'data', data: _currentTime }))
  }
  currentTime.value = _currentTime
  duration.value = Math.floor(videoPlayer.value.duration)
}

const scrollContainer = ref<HTMLElement | null>(null)
const currentPngIndex = ref<null | number>(null)

/**
 * 监听滚动事件，更新currentPngIndex
 */
const onScroll = () => {
  if (currentChapter.value?.transCodingStatus === TransCodingStatusEnum.ING) {
    debounceMessage('当前章节正在转码中，请稍后再试', 'warning')
    return
  } else if (
    currentChapter.value?.transCodingStatus === TransCodingStatusEnum.FAIL
  ) {
    debounceMessage('当前章节转码失败，请刷新页面重试', 'warning')
    return
  }

  if (!websocket.value) {
    return
  }
  if (!scrollContainer.value || !currentChapter.value?.filePath?.length) return

  const container = scrollContainer.value
  const containerHeight = container.clientHeight

  const images = container.getElementsByClassName('image-item')
  if (!images.length) return

  const containerRect = container.getBoundingClientRect()
  const firstImageTop =
    images[0].getBoundingClientRect().top - containerRect.top

  if (
    Math.abs(firstImageTop) > -1 &&
    Math.abs(firstImageTop) < (images[0] as HTMLElement).offsetHeight / 3
  ) {
    currentPngIndex.value = 0
    return
  }
  // 从后往前遍历，找到第一个顶部已经进入可视区域的图片
  for (let i = images.length - 1; i >= 0; i--) {
    const image = images[i] as HTMLElement
    const imageRect = image.getBoundingClientRect()

    // 图片顶部相对于容器顶部的位置
    const imageTopRelativeToContainer = imageRect.top - containerRect.top

    // 只要图片顶部进入或已经在可视区域内（包括已经滚过的）
    if (imageTopRelativeToContainer <= containerHeight) {
      currentPngIndex.value = i
      break
    }
  }
}

watch(
  () => currentPngIndex.value,
  (val) => {
    // console.log('发送结束消息给后端', val + 1)
    if (
      !websocket.value ||
      val === null ||
      currentChapter.value?.contentStatus === ContentStatusEnum.END
    ) {
      loading.value = false
      return
    }
    if (val + 1 === currentChapter.value?.filePath?.length) {
      // 当滚动到最后一页时，使用 watchEffect 等待 loading 完成后发送结束消息
      const stopWatch = watchEffect(() => {
        if (
          !loading.value &&
          websocket.value &&
          websocket.value.readyState === WebSocket.OPEN
        ) {
          console.log('发送结束消息给后端', val + 1)
          websocket.value.send(JSON.stringify({ type: 'end', data: val + 1 }))
          // 发送完成后停止监听
          stopWatch()
        }
      })
    }
  }
)

const websocket = ref<WebSocket | null>(null)
const isDestroy = ref(false)

/**
 * 消息防抖函数
 */
const debounceMessage = debounce(
  (message: string, type: 'success' | 'warning' | 'info' | 'error') => {
    ElMessage[type](message)
  },
  1000,
  {
    leading: true,
    trailing: false,
  }
)

// WebSocket连接初始化
const asrWebSocket = () => {
  const token = getToken()!
  const dataId = currentChapter.value?.contentId
  // 商密网环境使用VITE_APP_WEBSOCKET_SM_URL
  const websocketUrl =
    import.meta.env.PROD && isIPAddress()
      ? import.meta.env.VITE_APP_WEBSOCKET_SM_URL
      : import.meta.env.VITE_APP_WEBSOCKET_URL
  const url = `${websocketUrl}/socket/course-study?auth=${encodeURIComponent(token)}&dataId=${dataId}&trainingId=${props.currentTraining.trainingId}`
  websocket.value = new WebSocket(url)

  websocket.value.onopen = () => {
    console.log('WebSocket连接成功')
  }

  websocket.value.onmessage = (evt) => {
    console.log('接收WebSocket消息', evt)
    const { type, data } = JSON.parse(evt.data)
    if (type === 'error') {
      ElMessage.error(data)
    } else if (type === 'close') {
      ElMessageBox.confirm(`${data}`, '提示', {
        confirmButtonText: '确定',
        showConfirmButton: true,
      }).then(async () => {})
    } else if (type === 'data') {
      currentChapter.value!.accumulatedSeconds = Number(data)
    } else if (type === 'end') {
      currentChapter.value!.contentStatus = ContentStatusEnum.END
      updateCourseStatus()
      ElMessage.success('当前章节已播放完毕')
    }
  }

  websocket.value.onerror = (evt) => {
    console.error('WebSocket错误：', evt)
    ElMessage.error('WebSocket连接错误，请刷新页面重试')
  }

  websocket.value.onclose = (evt) => {
    console.log('WebSocket关闭：', evt)
  }
}

/**
 * 根据章节的状态更新课程的状态，如果章节状态全部为ContentStatusEnum.END，那么课程状态为ContentStatusEnum.END
 */
const updateCourseStatus = () => {
  props.currentTraining.courseVOS?.forEach((course) => {
    if (
      course.courseContents.every(
        (content) => content.contentStatus === ContentStatusEnum.END
      )
    ) {
      course.courseStatus = ContentStatusEnum.END
    }
  })
}

/**
 * WebSocket心跳检测
 */
const keepAlive = async () => {
  if (isDestroy.value) return

  try {
    if (websocket.value && websocket.value.readyState === WebSocket.OPEN) {
      websocket.value.send(JSON.stringify({ type: 'heart', data: '1' }))
    } else if (
      websocket.value &&
      websocket.value.readyState === WebSocket.CONNECTING
    ) {
      // WebSocket正在连接中，等待
    } else {
      asrWebSocket()
    }
    await sleep(1000)
    keepAlive()
  } catch (error) {
    console.log(error)
  }
}
onMounted(async () => {
  // 初始化章节数据
  await initChapterData()
  // 初始化WebSocket连接
  keepAlive()
})

/**
 * 返回按钮处理
 */
const handleBack = () => {
  emit('toCourse')
}

/**
 * 切换章节
 */
const switchChapter = async (id: string) => {
  if (id === currentContentId.value) return
  currentContentId.value = id
  updateCurrentChapter()
  await initChapterData()
  // 因为每个章节的dataId不一样，所以需要重新初始化WebSocket连接
  websocket.value?.close()
  websocket.value = null
  asrWebSocket()
}

/**
 * 格式化时间显示
 */
const formatTime = (durationSeconds: number, contentType?: number) => {
  if (contentType === 0) {
    return `${durationSeconds}页`
  }

  const mins = Math.floor(durationSeconds / 60)
  const secs = durationSeconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

onBeforeUnmount(() => {
  isDestroy.value = true

  // 移除事件监听
  if (scrollContainer.value) {
    scrollContainer.value.removeEventListener('scroll', onScroll)
  }

  // 关闭WebSocket连接
  websocket.value?.close()
  websocket.value = null
})
</script>

<style lang="scss" scoped>
.learning-container {
  display: flex;
  height: 100%;

  // 移动端布局
  &.is-mobile {
    flex-direction: column;

    .play-container {
      flex: 1;
      min-height: 0;
      padding: 12px;

      .mb-4 {
        margin-bottom: 8px !important;
      }
    }

    .course-info {
      width: 100% !important;
      max-height: 60%;
      border-left: none !important;
      border-top: 1px solid var(--border-lighter);
      transition: max-height 0.3s ease;
      padding: 12px;

      &.mobile-drawer {
        max-height: 48px;
        overflow: hidden;
      }

      .chapter-list {
        .chapter-item {
          padding: 6px 10px;

          .flex {
            font-size: 13px;
          }

          .ml-6 {
            margin-left: 1rem;
          }
        }
      }
    }
  }

  .play-container {
    display: flex;
    flex-direction: column;
    flex: 1;
    background-color: var(--fill-dark);
    position: relative;
    height: 100%;
    padding: 16px;
    overflow: hidden;

    .video-player {
      width: 100%;
      flex: 1;
      object-fit: contain;

      /* 隐藏视频原生进度条 */
      &::-webkit-media-controls-timeline,
      &::-webkit-media-controls-current-time-display,
      &::-webkit-media-controls-time-remaining-display,
      &::-webkit-media-controls-progress-bar {
        display: none !important;
      }
    }

    .video-progress {
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 100%;
      padding: 0 16px 16px;
      z-index: 10;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.5), transparent);
      pointer-events: none;

      .time-display {
        margin-bottom: 12px;
        margin-left: 16px;
        color: #fff;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 4px;

        .separator {
          opacity: 0.7;
        }
      }

      .progress-slider {
        :deep(.el-slider__runway) {
          height: 4px;
          background-color: rgba(255, 255, 255, 0.3);
          margin: 0;
        }
        :deep(.el-slider__bar) {
          height: 4px;
          background-color: var(--primary-color);
        }
        :deep(.el-slider__button) {
          display: none;
        }
      }
    }

    .image-scroll-container {
      flex: 1;
      overflow-y: auto;
      user-select: none; /* 防止拖动时选中文本 */

      .image-scroll-content {
        display: flex;
        flex-direction: column;
        align-items: center;

        .image-item {
          margin-bottom: 10px;

          .scroll-image {
            max-width: 100%;
            height: auto;
            object-fit: contain;
            pointer-events: none; /* 防止图片干扰拖动事件 */
          }
        }
      }
    }
  }

  .course-info {
    width: 480px;
    padding: 16px;
    overflow-y: auto;
    border-left: 1px solid var(--border-lighter);

    .mobile-toggle-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px;
      margin-bottom: 12px;
      background-color: var(--fill-base);
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.3s;
      font-size: 14px;
      color: var(--text-primary);

      &:hover {
        background-color: var(--fill-light);
      }

      &:active {
        transform: scale(0.98);
      }
    }

    h2 {
      margin-top: 0;
      margin-bottom: 16px;
      font-size: 18px;
      color: var(--text-primary);
    }

    .chapter-list {
      .chapter-item {
        position: relative;
        border-radius: 4px;
        padding: 8px 12px;
        cursor: pointer;
        transition: all 0.3s;

        &.active {
          background-color: var(--primary-color-9) !important;
        }

        .chapter-title {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow: hidden;

          .chapter-index {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background-color: var(--fill-base);
            font-size: 12px;
          }
        }
      }
    }
  }
}
</style>

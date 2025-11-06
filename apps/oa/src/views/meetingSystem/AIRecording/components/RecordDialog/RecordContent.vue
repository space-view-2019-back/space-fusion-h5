<template>
  <!-- 语音原文 -->
  <div class="record-content">
    <div class="flex h-[24px] items-center gap-3 pl-4">
      <img :src="articleUrl" class="h-[20px] w-[20px]" />
      <div class="title-gradient flex items-center gap-2 text-xl font-bold">
        <span>原文</span>
        <Button
          type="primary"
          @click.stop="handleReTranscribeAudio"
          link
          v-if="!isShare"
        >
          <el-icon :class="{ 'is-loading': extractAudioLoading }">
            <Refresh />
          </el-icon>
        </Button>
      </div>
      <div style="margin-left: auto">
        <Tooltip content="分享" v-if="!isShare">
          <Button link square @click.stop="handShare">
            <template #icon>
              <Share2 :size="16" />
            </template>
          </Button>
        </Tooltip>
        <Tooltip content="下载原文">
          <Button link square @click.stop="handleDownload">
            <template #icon>
              <FileDown :size="16" />
            </template>
          </Button>
        </Tooltip>
        <Popover
          placement="bottom-end"
          width="380"
          trigger="hover"
          v-model:visible="popoverVisible"
        >
          <template #reference>
            <Button link square @click.stop>
              <template #icon>
                <TextSearch :size="16" />
              </template>
            </Button>
          </template>
          <Form
            :model="form"
            ref="formRef"
            label-width="60"
            label-position="left"
          >
            <FormItem label="查找" prop="search">
              <div class="flex w-full items-center gap-1">
                <Input
                  v-model="form.search"
                  clearable
                  placeholder="请输入查找内容"
                />
                <Button link :icon="ArrowLeftBold" @click="handleSearchPrev" />
                <div class="flex items-center gap-1">
                  <span class="text-(--text-regular)">
                    {{ currentIndex }}
                  </span>
                  <span>/</span>
                  <span>{{ allCount }}</span>
                </div>
                <Button link :icon="ArrowRightBold" @click="handleSearchNext" />
              </div>
            </FormItem>
            <!-- 替换为 -->
            <FormItem label="替换为" prop="replace" v-if="!isShare">
              <Input
                v-model="form.replace"
                clearable
                placeholder="请输入替换内容"
              />
            </FormItem>
            <div class="flex w-full justify-end" v-if="!isShare">
              <Button type="info" plain @click="handleReplaceAll">
                全部替换
              </Button>
              <Button type="info" plain @click="handleReplace">替换</Button>
            </div>
          </Form>
        </Popover>
      </div>
    </div>
    <div
      class="section-content"
      v-loading="contentListLoading"
      v-if="contentList.length"
    >
      <div
        ref="containerRef"
        class="virtual-container"
        @scroll="handleManualScroll"
      >
        <div
          :style="{
            height: `${virtualizerInstance.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }"
        >
          <div
            v-for="virtualRow in virtualRows"
            :key="String(virtualRow.key)"
            :data-index="virtualRow.index"
            :ref="(el) => measureElement(el)"
            :style="{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualRow.start}px)`,
            }"
            class="scroller-item"
            :class="'tidx_' + contentList[virtualRow.index].timeIdx"
          >
            <div class="flex h-12 items-center">
              <div class="discussion-user mr-2 !mb-0 !w-auto" v-if="isShare">
                {{ contentList[virtualRow.index].speaker }}
              </div>
              <Cascader
                v-else
                class="record-cascader"
                :model-value="contentList[virtualRow.index].speaker"
                :options="userSelect"
                :placeholder="contentList[virtualRow.index].speaker || ''"
                :show-all-levels="false"
                filterable
                :props="{
                  value: 'label',
                  label: 'label',
                }"
                @change="
                  (e) =>
                    handleCascaderChange(
                      e as CascaderValue[],
                      contentList[virtualRow.index]
                    )
                "
                @visible-change="
                  (e) =>
                    handleCascaderVisibleChange(
                      e,
                      contentList[virtualRow.index]
                    )
                "
              />
              <div
                class="mr-2 flex items-center transition-all duration-300"
                :class="{
                  'w-0 overflow-hidden':
                    !contentList[virtualRow.index].isEditing,
                  'w-auto overflow-visible':
                    contentList[virtualRow.index].isEditing,
                }"
              >
                <Button
                  type="primary"
                  size="small"
                  :disabled="
                    contentList[virtualRow.index].speaker ===
                    contentList[virtualRow.index].tempSpeaker
                  "
                  @click="handleReplaceUser(contentList[virtualRow.index])"
                >
                  单个
                </Button>
                <Button
                  size="small"
                  :disabled="
                    contentList[virtualRow.index].speaker ===
                    contentList[virtualRow.index].tempSpeaker
                  "
                  @click="handleReplaceAllUser(contentList[virtualRow.index])"
                >
                  全局
                </Button>
              </div>
              <span>{{ contentList[virtualRow.index].time }}</span>
            </div>
            <div
              :contenteditable="!isShare"
              class="rounded-lg border border-transparent bg-(--fill-base) px-[12px] py-[16px]"
              :class="{
                'bg-(--primary-color) text-(--text-white)':
                  rightIndex == virtualRow.index && allCount === 0,
                'bg-(--fill-base)': rightIndex != virtualRow.index,
              }"
              @blur="(e) => handleContentBlur(e, contentList[virtualRow.index])"
              @focus="(e) => handleFocus(e)"
              @blur.capture="(e) => handleBlur(e)"
              v-html="
                getHighlightedContent(
                  contentList[virtualRow.index].content,
                  virtualRow.index
                )
              "
              @click="
                setAudioTime(
                  contentList[virtualRow.index].time,
                  virtualRow.index
                )
              "
            ></div>
          </div>
        </div>
      </div>
    </div>
    <LoadingSkeleton
      v-else-if="!record?.handleEndAt"
      class="mt-[8px] !h-[calc(100%-32px)]"
    >
      原文生成中...
    </LoadingSkeleton>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeftBold, ArrowRightBold, Refresh } from '@element-plus/icons-vue'
import {
  AudioContent,
  BAiMeetingAudio,
  extractAudioApi,
  generateShareParamsApi,
  getAudioContentApi,
  updateContentApi,
  UpdateContentDTO,
  UpdateContentTypeEnum,
} from '@oa/api/space-cloud-office-platform/aiMeeting'
import articleUrl from '@oa/assets/images-oa/article.png'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useClipboard } from '@vueuse/core'
import { FileDown, Share2, TextSearch } from 'lucide-vue-next'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import {
  CascaderValue,
  ElMessage,
  ElMessageBox,
  FormInstance,
} from 'element-plus'

import {
  Button,
  Cascader,
  Form,
  FormItem,
  Input,
  LoadingSkeleton,
  Popover,
  Tooltip,
} from '@monorepo/ui'

interface Props {
  contentList: AudioContent[]
  isShare: boolean
  record: BAiMeetingAudio | null
  userSelect: any[]
  rightIndex: number | null
}

interface Emits {
  (e: 'update:contentList', value: AudioContent[]): void
  (e: 'update:rightIndex', value: number | null): void
  (e: 'set-audio-time', time: string, contentIndex?: number): void
}

const props = withDefaults(defineProps<Props>(), {
  rightIndex: null,
})

const emit = defineEmits<Emits>()

// 使用 vueuse 的剪贴板功能，设置 legacy: true 以支持降级方案
const { copy, copied, isSupported } = useClipboard({ legacy: true })

// 是否手动滚动原文
const isManualScroll = ref(false)

// 手动滚动定时器
let manualScrollTimer: number | null = null

// TanStack Virtual 相关配置
const containerRef = ref<HTMLElement>()

// 创建虚拟化器实例
const virtualizerInstance = useVirtualizer({
  get count() {
    return props.contentList.length
  },
  getScrollElement: () => containerRef.value || null,
  estimateSize: () => 120, // 估算高度，会根据实际内容动态调整
  overscan: 5,
})

const virtualRows = computed(() => {
  return virtualizerInstance.value.getVirtualItems()
})

/**
 * 测量虚拟滚动元素的实际高度
 * 用于虚拟滚动器动态调整元素高度
 * @param el Vue组件实例或DOM元素
 */
const measureElement = (el: unknown) => {
  if (!el || typeof el !== 'object') {
    return
  }

  // 处理 Vue 组件实例或 DOM 元素
  let element: Element | null = null
  if ('$el' in el) {
    element = (el as any).$el
  } else if (el instanceof Element) {
    element = el
  }

  if (element) {
    virtualizerInstance.value.measureElement(element)
  }
}

const form = ref({
  search: '',
  replace: '',
})

const currentIndex = ref(0)
const allCount = ref(0)
// 搜索结果：记录匹配的内容项索引和匹配位置
const searchResults = ref<
  { contentIndex: number; matches: { start: number; end: number }[] }[]
>([])
const searchTimeout = ref<number | null>(null)
const popoverVisible = ref(false)

// 监听搜索关键词变化
watch(
  () => form.value.search,
  (newVal) => {
    if (searchTimeout.value) {
      clearTimeout(searchTimeout.value)
    }

    searchTimeout.value = setTimeout(() => {
      if (newVal.trim()) {
        performSearch()
      } else {
        clearSearch()
      }
    }, 300)
  },
  { immediate: true }
)

/**
 * 执行搜索功能
 * 在原文内容列表中搜索匹配的关键词，记录所有匹配位置
 * 搜索完成后自动滚动到第一个匹配结果
 */
const performSearch = () => {
  clearSearch()

  if (!form.value.search.trim()) return

  const searchTerm = form.value.search
  const regex = new RegExp(escapeRegExp(searchTerm), 'gi')

  // 在 contentList 数据中搜索
  props.contentList.forEach((item, contentIndex) => {
    const matches: { start: number; end: number }[] = []
    let match

    // 重置正则表达式的lastIndex
    regex.lastIndex = 0

    while ((match = regex.exec(item.content)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
      })

      // 防止无限循环
      if (regex.lastIndex === match.index) {
        regex.lastIndex++
      }
    }

    if (matches.length > 0) {
      searchResults.value.push({
        contentIndex,
        matches,
      })
    }
  })

  // 计算总匹配数
  allCount.value = searchResults.value.reduce(
    (total, result) => total + result.matches.length,
    0
  )
  currentIndex.value = allCount.value > 0 ? 1 : 0

  // 滚动到第一个结果
  if (allCount.value >= 1) {
    scrollToResult(1)
  }
}

/**
 * 清除搜索结果
 * 重置搜索相关的所有状态
 */
const clearSearch = () => {
  searchResults.value = []
  allCount.value = 0
  currentIndex.value = 0
  emit('update:rightIndex', null)
}

/**
 * 转义正则表达式特殊字符
 * 用于搜索时防止特殊字符被解析为正则表达式
 * @param string 需要转义的字符串
 * @returns 转义后的字符串
 */
const escapeRegExp = (string: string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 滚动到指定索引的搜索结果
 * @param targetIndex 搜索结果索引（从1开始）
 */
const scrollToResult = (targetIndex: number) => {
  let currentCount = 0
  let targetContentIndex = -1
  let targetMatchIndex = -1

  // 找到目标索引对应的内容项和匹配项
  for (const result of searchResults.value) {
    for (let i = 0; i < result.matches.length; i++) {
      currentCount++
      if (currentCount === targetIndex) {
        targetContentIndex = result.contentIndex
        targetMatchIndex = i
        break
      }
    }
    if (targetContentIndex !== -1) break
  }

  if (targetContentIndex !== -1) {
    // 使用虚拟滚动滚动到目标内容项
    // 注意：smooth 行为在动态大小场景下可能不完全支持，使用 auto 作为备选
    virtualizerInstance.value.scrollToIndex(targetContentIndex, {
      align: 'center',
      behavior: 'auto', // 改为 auto 以避免 smooth 行为在动态大小下的兼容性问题
    })

    // 设置右侧高亮索引
    emit('update:rightIndex', targetContentIndex)
  }
}

/**
 * 处理下载原文内容
 * 将原文内容导出为TXT文件
 */
const handleDownload = () => {
  if (!props.contentList || props.contentList.length === 0) {
    ElMessage.warning('暂无内容可下载')
    return
  }

  // 构建文件内容
  let fileContent = ''

  props.contentList.forEach((item) => {
    // 添加发言人和时间（保持原有的时间格式）
    fileContent += `${item.speaker} ${item.time}\n`
    // 添加发言内容
    fileContent += `${item.content}\n\n`
  })

  // 创建 Blob 对象
  const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' })

  // 创建下载链接
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url

  // 设置文件名，使用会议记录的文件名或默认名称
  const subject = props.record?.subject
  const fileName =
    subject && !subject.startsWith('office-audio')
      ? `${subject.replace(/\.[^/.]+$/, '')}.txt`
      : '会议原文.txt'
  link.download = fileName

  // 触发下载
  document.body.appendChild(link)
  link.click()

  // 清理
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  ElMessage.success('文件下载成功')
}

/**
 * 向前搜索（上一个匹配结果）
 * 在搜索结果中向上跳转到上一个匹配项
 */
const handleSearchPrev = () => {
  if (allCount.value === 0) return

  currentIndex.value =
    currentIndex.value <= 1 ? allCount.value : currentIndex.value - 1

  scrollToResult(currentIndex.value)
}

/**
 * 向后搜索（下一个匹配结果）
 * 在搜索结果中向下跳转到下一个匹配项
 */
const handleSearchNext = () => {
  if (allCount.value === 0) return

  currentIndex.value =
    currentIndex.value >= allCount.value ? 1 : currentIndex.value + 1

  scrollToResult(currentIndex.value)
}

/**
 * 替换当前匹配项
 * 将当前高亮的搜索结果替换为指定内容
 */
const handleReplace = async () => {
  if (allCount.value === 0 || !form.value.replace) return

  let currentCount = 0
  let targetContentIndex = -1
  let targetMatchIndex = -1

  // 找到目标索引对应的内容项和匹配项
  for (const result of searchResults.value) {
    for (let i = 0; i < result.matches.length; i++) {
      currentCount++
      if (currentCount === currentIndex.value) {
        targetContentIndex = result.contentIndex
        targetMatchIndex = i
        break
      }
    }
    if (targetContentIndex !== -1) break
  }

  if (targetContentIndex !== -1 && targetMatchIndex !== -1) {
    const item = props.contentList[targetContentIndex]
    const match = searchResults.value.find(
      (r) => r.contentIndex === targetContentIndex
    )?.matches[targetMatchIndex]

    if (item && match) {
      // 替换内容
      const newContent =
        item.content.substring(0, match.start) +
        form.value.replace +
        item.content.substring(match.end)

      // 更新数据库
      const params = {
        id: item.id!,
        audioId: item.audioId,
        tarData: newContent,
        type: UpdateContentTypeEnum.REPLACE_LINE_CONTENT,
      } as UpdateContentDTO

      try {
        const { status } = await updateContentApi(params)
        if (status) {
          ElMessage.success('内容替换成功')
          // 更新本地内容
          item.content = newContent
          // 通知父组件更新
          emit('update:contentList', [...props.contentList])

          // 重新执行搜索以更新结果
          setTimeout(() => {
            performSearch()
          }, 100)
        }
      } catch (error) {
        ElMessage.error('内容替换失败')
        console.error('替换内容失败', error)
      }
    }
  }
}

/**
 * 替换所有匹配项
 * 将所有搜索结果中的匹配项全部替换为指定内容
 */
const handleReplaceAll = async () => {
  if (allCount.value === 0 || !form.value.replace || !props.record?.id) return

  const params = {
    audioId: props.record.id,
    srcData: form.value.search,
    tarData: form.value.replace,
    type: UpdateContentTypeEnum.REPLACE_ALL_CONTENT,
  } as UpdateContentDTO

  try {
    const { status } = await updateContentApi(params)
    if (status) {
      ElMessage.success('替换所有内容成功')
      // 重新获取更新后的内容
      await getAudioContent()

      // 重新执行搜索以更新结果
      setTimeout(() => {
        performSearch()
      }, 100)
    }
  } catch (error) {
    ElMessage.error('替换所有内容失败')
    console.error('替换所有内容失败', error)
  }
}

/**
 * 获取带高亮标记的内容
 * 将搜索结果中的匹配文本用HTML标签包裹，用于显示高亮效果
 * @param content 原始内容
 * @param contentIndex 内容项索引
 * @returns 带高亮HTML标签的内容
 */
const getHighlightedContent = (content: string, contentIndex: number) => {
  if (!form.value.search.trim()) return content

  const result = searchResults.value.find(
    (r) => r.contentIndex === contentIndex
  )
  if (!result || result.matches.length === 0) return content

  // 按倒序排序匹配项，从后往前替换，避免索引偏移
  const sortedMatches = [...result.matches].sort((a, b) => b.start - a.start)
  let highlightedContent = content

  // 计算当前高亮项的索引
  let currentCount = 0

  for (const searchResult of searchResults.value) {
    if (searchResult.contentIndex === contentIndex) {
      break
    }
    currentCount += searchResult.matches.length
  }

  sortedMatches.forEach((match, index) => {
    const matchIndex = result.matches.length - 1 - index // 因为是倒序处理
    const globalMatchIndex = currentCount + matchIndex + 1

    const before = highlightedContent.substring(0, match.start)
    const matchText = highlightedContent.substring(match.start, match.end)
    const after = highlightedContent.substring(match.end)

    const isCurrentMatch = globalMatchIndex === currentIndex.value
    const className = isCurrentMatch
      ? 'search-highlight search-current'
      : 'search-highlight'

    highlightedContent =
      before + `<span class="${className}">${matchText}</span>` + after
  })

  return highlightedContent
}

const formRef = ref<FormInstance>()

/**
 * 语音重转写（右侧原文内容）
 * 重新对音频进行转写，生成新的原文内容列表
 */
/** 音频转写轮询定时器 */
let audioTranscriptionTimer: number | null = null
const extractAudioLoading = ref(false)
const handleReTranscribeAudio = async () => {
  if (!props.record || !props.record.id) {
    return
  }

  // 如果正在提取中，再次点击则停止
  if (extractAudioLoading.value) {
    clearAudioTranscriptionTimer()
    ElMessage.success('已停止语音重提取')
    return
  }

  // 添加确认对话框
  try {
    await ElMessageBox.confirm(
      '确定要重新转写录音吗？重新转写将覆盖当前内容。',
      '确认重新转写',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
  } catch {
    // 用户取消操作
    return
  }

  const { status } = await extractAudioApi(props.record.id)
  if (!status) {
    return
  }
  ElMessage.info('语音重提取中...')
  clearAudioTranscriptionTimer()
  extractAudioLoading.value = true
  audioTranscriptionTimer = setInterval(fn, 3000)

  async function fn() {
    try {
      const { status, info } = await getAudioContentApi(props.record!.id!)
      if (status) {
        ElMessage.info('语音重提取中...')
        if (info && info.length && info[0].id !== props.contentList[0]?.id) {
          ElMessage.success('语音重提取完成')
          clearAudioTranscriptionTimer()
          const updatedContentList = info.map((item: AudioContent) => {
            const processedSpeaker =
              item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
            return {
              ...item,
              speaker: processedSpeaker,
              tempSpeaker: processedSpeaker,
              isEditing: false,
            }
          })
          emit('update:contentList', updatedContentList)
        }
      }
    } catch (error) {
      console.error('语音重提取失败', error)
      clearAudioTranscriptionTimer()
    }
  }
}

/**
 * 清除音频转写定时器
 * 停止语音重转写的轮询，重置加载状态
 */
const clearAudioTranscriptionTimer = () => {
  if (audioTranscriptionTimer) {
    clearInterval(audioTranscriptionTimer)
    audioTranscriptionTimer = null
  }
  extractAudioLoading.value = false
}

/**
 * 清除手动滚动定时器
 */
const clearManualScrollTimer = () => {
  if (manualScrollTimer) {
    clearTimeout(manualScrollTimer)
    manualScrollTimer = null
  }
}

/**
 * 处理手动滚动事件
 */
const handleManualScroll = () => {
  // 设置手动滚动标志为true
  isManualScroll.value = true

  // 清除之前的定时器
  clearManualScrollTimer()

  // 8秒后设置为false
  manualScrollTimer = setTimeout(() => {
    isManualScroll.value = false
    manualScrollTimer = null
  }, 8 * 1000)
}

/**
 * 处理内容编辑框获得焦点事件
 * 添加边框样式提示正在编辑
 * @param e 焦点事件
 */
const handleFocus = (e: FocusEvent) => {
  if (e.target) {
    ;(e.target as HTMLElement).style.border = '1px solid var(--primary-color)'
  }
}

/**
 * 处理内容编辑框失去焦点事件
 * 移除边框样式
 * @param e 焦点事件
 */
const handleBlur = (e: FocusEvent) => {
  if (e.target) {
    ;(e.target as HTMLElement).style.border = '1px solid transparent'
  }
}

/**
 * 处理原文内容编辑失去焦点事件
 * 当用户编辑原文内容后失去焦点时，保存更新到服务器
 * @param e 事件对象
 * @param item 音频内容项
 */
const handleContentBlur = async (e: Event, item: AudioContent) => {
  const target = e.target as HTMLElement
  // 使用textContent获取纯文本内容，不包含HTML标签
  const newContent = target.textContent || target.innerText || ''
  // 只在失去焦点时更新contentList
  if (newContent !== item.content) {
    const params = {
      id: item.id!,
      audioId: item.audioId,
      tarData: newContent,
      type: UpdateContentTypeEnum.REPLACE_LINE_CONTENT,
    } as UpdateContentDTO
    const { status } = await updateContentApi(params)
    if (status) {
      ElMessage.success('内容更新成功')
      // 更新本地内容为纯文本
      item.content = newContent
      // 通知父组件更新
      emit('update:contentList', [...props.contentList])
    }
  }
}

/**
 * 处理发言人选择器显示/隐藏事件
 * @param e 是否显示
 * @param item 音频内容项
 */
const handleCascaderVisibleChange = (e: boolean, item: AudioContent) => {
  if (e) {
    // 取消之前的编辑
    props.contentList.forEach((v) => {
      if (v.timeIdx !== item.timeIdx && v.isEditing) {
        v.speaker = v.tempSpeaker
        v.isEditing = false
      }
    })
    // 开始编辑
    item.isEditing = true
    emit('update:contentList', [...props.contentList])
  } else {
    if (item.tempSpeaker === item.speaker) {
      item.isEditing = false
      emit('update:contentList', [...props.contentList])
    }
  }
}

/**
 * 处理发言人选择器值改变事件
 * @param e 选中的值数组
 * @param item 音频内容项
 */
const handleCascaderChange = (e: CascaderValue[], item: AudioContent) => {
  item.speaker = (e[e.length - 1] as string) || ''
  item.isEditing = true
  emit('update:contentList', [...props.contentList])
}

/**
 * 处理单个用户替换
 * 只替换当前行的发言人
 * @param item 音频内容项
 */
const handleReplaceUser = async (item: AudioContent) => {
  if (item.speaker === item.tempSpeaker) {
    return
  }
  const params = {
    id: item.id!,
    audioId: item.audioId,
    tarData: item.speaker,
    type: UpdateContentTypeEnum.REPLACE_USER,
  } as UpdateContentDTO
  const { status } = await updateContentApi(params)
  if (status) {
    ElMessage.success('单用户替换成功')
    item.tempSpeaker = item.speaker
    item.isEditing = false
    emit('update:contentList', [...props.contentList])
  }
}

const contentListLoading = ref(false)
/**
 * 处理全局用户替换
 * 替换所有相同发言人为新的发言人
 * @param item 音频内容项
 */
const handleReplaceAllUser = async (item: AudioContent) => {
  if (item.speaker === item.tempSpeaker) {
    return
  }
  contentListLoading.value = true
  try {
    const srcData = item.tempSpeaker.replace('发言人', 'S')
    const params = {
      id: item.id!,
      audioId: item.audioId,
      srcData,
      tarData: item.speaker,
      type: UpdateContentTypeEnum.REPLACE_ALL_USER,
    } as UpdateContentDTO
    const { status } = await updateContentApi(params)
    if (status) {
      ElMessage.success('所有用户替换成功')
      await getAudioContent()
    }
  } catch (error) {
    item.speaker = item.tempSpeaker
  } finally {
    contentListLoading.value = false
  }
}

/**
 * 设置音频播放时间
 * 根据时间字符串跳转到对应的音频位置，如果点击的是当前正在播放的片段则不跳转
 * @param time 时间字符串，格式：HH:MM:SS
 * @param contentIndex 可选，内容项索引，用于判断是否当前播放片段
 */
const setAudioTime = (time: string, contentIndex?: number) => {
  emit('set-audio-time', time, contentIndex)
}

/**
 * 将时间字符串转换为秒数
 * @param timeStr 时间字符串，格式：HH:MM:SS
 * @returns 总秒数
 */
const timeStrToSeconds = (timeStr: string): number => {
  const [hours, minutes, seconds] = timeStr.split(':').map(Number)
  return hours * 3600 + minutes * 60 + seconds
}

/**
 * 处理分享功能
 * 生成分享链接并复制到剪贴板
 * 使用 vueuse 的 useClipboard 自动处理兼容性和降级方案
 */
const handShare = async () => {
  if (!props.record?.id) return

  try {
    const res = await generateShareParamsApi(props.record.id)
    // 拼接分享链接
    const shareUrl = `${window.location.origin}/sf-oa/#/meetingSystem/aiMeetingDetail?shareKey=${encodeURIComponent(
      (res.info as string) || ''
    )}`

    // 使用 vueuse 的 copy 方法，自动处理兼容性和降级
    // legacy: true 已启用，会自动使用 execCommand 作为降级方案
    // 如果 copy 失败会抛出异常，会被 catch 捕获
    await copy(shareUrl)
    ElMessage.success('分享链接已复制到剪贴板')
  } catch (error) {
    console.error('复制到剪贴板失败:', error)
    ElMessage.error('复制失败，请手动复制链接')
  }
}

/**
 * 获取语音原文内容
 */
const getAudioContent = async () => {
  if (!props.record?.id) return
  const { status, info } = await getAudioContentApi(props.record.id)
  if (status) {
    const updatedContentList = info.map((item: AudioContent) => {
      const processedSpeaker =
        item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
      return {
        ...item,
        speaker: processedSpeaker,
        tempSpeaker: processedSpeaker,
        isEditing: false,
      }
    })
    emit('update:contentList', updatedContentList)
  }
}

/**
 * 处理音频时间更新（由父组件调用）
 */
const handleTimeUpdate = (event: Event) => {
  const audio = event.target as HTMLAudioElement
  if (!audio) return

  const currentPlayTime = Math.floor(audio.currentTime)
  // 获取时分秒
  const seconds = currentPlayTime % 60
  const minutes = Math.floor(currentPlayTime / 60) % 60
  const hours = Math.floor(currentPlayTime / 3600)
  const timeIdx = hours * 10000 + minutes * 100 + seconds

  let findIndex = -1
  props.contentList.find((e, index) => {
    if (index < props.contentList.length - 1) {
      if (
        e.timeIdx <= timeIdx &&
        props.contentList[index + 1].timeIdx > timeIdx
      ) {
        findIndex = index
        return true
      }
    } else {
      findIndex = index
      return true
    }
    return false
  })

  // 查找匹配的原文条目
  if (findIndex !== -1) {
    // 更新高亮的条目
    emit('update:rightIndex', findIndex)

    if (isManualScroll.value) {
      return
    }
    // 滚动到对应位置
    // 注意：smooth 行为在动态大小场景下可能不完全支持，使用 auto 作为备选
    virtualizerInstance.value.scrollToIndex(findIndex, {
      align: 'start',
      behavior: 'auto', // 改为 auto 以避免 smooth 行为在动态大小下的兼容性问题
    })
  }
}

/**
 * 设置搜索关键词（由父组件调用，用于关键词点击搜索）
 */
const setSearchKeyword = (keyword: string) => {
  form.value.search = keyword
  popoverVisible.value = true
  // 触发搜索
  if (keyword.trim()) {
    performSearch()
  }
}

// 暴露给父组件的方法
defineExpose({
  handleTimeUpdate,
  scrollToIndex: (index: number) => {
    virtualizerInstance.value.scrollToIndex(index, {
      align: 'start',
    })
  },
  setSearchKeyword,
})

onBeforeUnmount(() => {
  clearAudioTranscriptionTimer()
  clearManualScrollTimer()
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
})
</script>

<style lang="scss" scoped>
.record-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 0 16px;

  // 移动端：移除 padding
  @media (max-width: 768px) {
    padding: 8px 0;
  }

  // 桌面端显示左侧边框（分割线），移动端隐藏
  &:not(.mobile-mode) {
    border-left: 1px solid var(--border-dark);
  }

  .section-content {
    margin-top: 8px;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    /* 移除 overflow: hidden 以显示滚动条 */
  }

  .virtual-container {
    /* 确保滚动条正常显示 */
    flex: 1;
    min-height: 0;
    overflow-y: auto !important;
    overflow-x: hidden;
    padding-right: 16px;

    // 移动端：移除 padding
    @media (max-width: 768px) {
      padding: 0;
    }

    /* 自定义滚动条样式 */
    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-track {
      background: var(--fill-blank);
      border-radius: 3px;
    }
    &::-webkit-scrollbar-thumb {
      background: var(--border-dark);
      border-radius: 3px;
    }
    &::-webkit-scrollbar-thumb:hover {
      background: var(--text-regular);
    }
  }
}

.title-gradient {
  width: fit-content;
  text-align: center;
  background-image: linear-gradient(to right top, #57b8fb, #2f25e7);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.scroller-item {
  padding: 8px 0;
}

.discussion-user {
  width: 64px;
  margin-bottom: 6px;
  white-space: nowrap;
  color: var(--primary-color);
}

:deep(.record-cascader) {
  .el-input {
    width: 76px;
    --el-input-placeholder-color: var(--primary-color);
    .el-input__wrapper {
      border: none;
      box-shadow: none;
      background-color: transparent;
      padding: 0 2px;
      .el-input__inner {
        color: var(--primary-color);
      }
      .el-input__suffix {
        display: none;
      }
    }
  }
}

/* 搜索高亮样式 */
:deep(.search-highlight) {
  background-color: rgba(255, 255, 0, 0.4);
  border-radius: 2px;
  padding: 1px 2px;
}

:deep(.search-current) {
  background-color: var(--primary-color) !important;
  color: white !important;
  border-radius: 2px;
  padding: 1px 2px;
}
</style>

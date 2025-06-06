<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <template #header>
        <div
          class="max-w-[1000px] rounded p-2 text-base"
          contenteditable="true"
          @blur="handleSubjectBlur"
          @focus="handleSubjectFocus"
          @keydown="handleSubjectKeydown"
        >
          {{ record?.subject || '无会议主题，请点击修改' }}
        </div>
      </template>
      <div class="record-details-container">
        <!-- 左侧 -->
        <div class="record-main">
          <div class="flex items-center">
            <img :src="aiUrl" alt="ai" class="h-[20px] w-[20px]" />
            <div class="title-gradient mr-auto text-xl font-bold">智能速览</div>
            <Button
              type="primary"
              @click="handleExtract"
              plain
              :disabled="!record?.handleEndAt"
            >
              <el-icon :class="{ 'is-loading': isExtracting }">
                <Refresh />
              </el-icon>
              <span>文案重提取</span>
            </Button>
          </div>
          <div>
            <div class="section-title">关键词</div>
            <div class="keywords-content">
              <template v-if="record?.extractResultObj?.KEYWORDS?.length">
                <span
                  class="keyword-tag"
                  v-for="(keyword, index) in record?.extractResultObj?.KEYWORDS"
                  :key="index"
                >
                  {{ keyword }}
                </span>
              </template>
            </div>
          </div>

          <div class="summary-section">
            <div class="section-title mb-[8px]">全文概要</div>
            <div class="summary-content">
              {{ record?.extractResultObj?.SUMMARY }}
            </div>
          </div>

          <div class="navigation-tabs">
            <div
              v-for="(tab, index) in tabs"
              :key="index"
              :class="['nav-tab', { active: activeTab === index }]"
              @click="activeTab = index"
            >
              {{ tab.name }}
            </div>
          </div>

          <div class="tab-content" v-if="activeTab === 0">
            <!-- 章节速览内容 -->
            <div class="timeline-container">
              <template
                v-if="record?.extractResultObj?.CHAPTER_OVERVIEWS?.length"
              >
                <div
                  class="timeline-item"
                  v-for="(point, index) in record?.extractResultObj
                    ?.CHAPTER_OVERVIEWS"
                  :key="index"
                >
                  <div class="time-marker">{{ point.TIME }}</div>
                  <div
                    class="timeline-content"
                    :class="{
                      active: leftIndex === index,
                    }"
                    @click.stop="
                      (event) => handleScrollTo(event, index, point.timeIdx)
                    "
                  >
                    <div class="timeline-title">{{ point.TOPIC }}</div>
                    <div class="timeline-description">
                      {{ point.CONTENT }}
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </div>

          <div class="tab-content" v-else-if="activeTab === 1">
            <!-- 发言总结内容 -->
            <div class="discussion-section">
              <template
                v-if="record?.extractResultObj?.DISCUSSION_POINTS?.length"
              >
                <div
                  v-for="(point, index) in record?.extractResultObj
                    ?.DISCUSSION_POINTS"
                  :key="index"
                  class="discussion-item"
                >
                  <div class="flex items-center gap-4">
                    <div class="discussion-user">{{ point.USER }}</div>
                    <div class="discussion-content">{{ point.CONTENT }}</div>
                  </div>
                </div>
              </template>
            </div>
          </div>

          <div class="tab-content" v-else-if="activeTab === 2">
            <!-- 要点回顾内容 -->
            <div
              class="insights-section"
              v-if="record?.extractResultObj?.IMPORTANT_INSIGHTS?.length"
            >
              <div
                v-for="(insight, index) in record?.extractResultObj
                  ?.IMPORTANT_INSIGHTS"
                :key="index"
                class="insight-item"
                :class="{
                  active: leftIndex === index,
                }"
                @click.stop="
                  (event) => handleScrollTo(event, index, insight.timeIdx)
                "
              >
                <div class="flex gap-4">
                  <div
                    class="h-[24px] min-w-[48px] rounded bg-(--fill-blank) text-center leading-[24px] text-(--primary-color) italic"
                  >
                    要点
                  </div>
                  <div>
                    <div class="insight-problem">{{ insight.PROBLEM }}</div>
                    <div class="insight-reply">{{ insight.PROBLEM_REPLY }}</div>
                    <span class="insight-user">{{ insight.USER }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="tab-content" v-else-if="activeTab === 3">
            <!-- 待办事项内容 -->
            <div
              class="actions-section"
              v-if="
                record?.extractResultObj?.ACTION_ITEMS &&
                record?.extractResultObj?.ACTION_ITEMS.length
              "
            >
              <div
                v-for="(action, index) in record?.extractResultObj
                  ?.ACTION_ITEMS"
                :key="index"
                class="action-item"
                :class="{
                  active: leftIndex === index,
                }"
                @click.stop="
                  (event) => handleScrollTo(event, index, action.timeIdx)
                "
              >
                {{ action.ITEM }}
              </div>
            </div>
          </div>
        </div>
        <!-- 语音原文 -->
        <div class="record-content">
          <div class="flex h-[24px] items-center gap-3 pl-4">
            <img :src="articleUrl" class="h-[20px] w-[20px]" />
            <div class="text-xl font-bold">原文</div>
            <Button
              type="primary"
              plain
              style="margin-left: auto"
              @click="handleExtractAudio"
            >
              <el-icon :class="{ 'is-loading': extractAudioLoading }">
                <Refresh />
              </el-icon>
              <span>语音重提取</span>
            </Button>
            <Tooltip content="下载原文">
              <Button link :icon="Download" @click="handleDownload" />
            </Tooltip>
            <Popover placement="bottom-end" trigger="hover" width="380">
              <template #reference>
                <Button link :icon="Switch" />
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
                    <Button
                      link
                      :icon="ArrowLeftBold"
                      @click="handleSearchPrev"
                    />
                    <div class="flex items-center gap-1">
                      <span class="text-(--text-regular)">
                        {{ currentIndex }}
                      </span>
                      <span>/</span>
                      <span>{{ allCount }}</span>
                    </div>
                    <Button
                      link
                      :icon="ArrowRightBold"
                      @click="handleSearchNext"
                    />
                  </div>
                </FormItem>
                <!-- 替换为 -->
                <FormItem label="替换为" prop="replace">
                  <Input
                    v-model="form.replace"
                    clearable
                    placeholder="请输入替换内容"
                  />
                </FormItem>
                <div class="flex w-full justify-end">
                  <Button type="info" plain @click="handleReplaceAll">
                    全部替换
                  </Button>
                  <Button type="info" plain @click="handleReplace">替换</Button>
                </div>
              </Form>
            </Popover>
          </div>
          <div
            class="section-content"
            v-loading="contentListLoading"
            v-if="contentList.length"
          >
            <div
              ref="containerRef"
              class="virtual-container"
              style="height: 100%; overflow: auto"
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
                    <Cascader
                      class="record-cascader"
                      :model-value="contentList[virtualRow.index].speaker"
                      :options="MSStore.userSelect"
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
                      class="mr-4 flex items-center transition-all duration-300"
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
                        @click="
                          handleReplaceUser(contentList[virtualRow.index])
                        "
                      >
                        单个
                      </Button>
                      <Button
                        size="small"
                        @click="
                          handleReplaceAllUser(contentList[virtualRow.index])
                        "
                      >
                        全局
                      </Button>
                    </div>
                    <span>{{ contentList[virtualRow.index].time }}</span>
                  </div>
                  <div
                    contenteditable="true"
                    class="rounded-lg border border-transparent px-[12px] py-[16px]"
                    :class="{
                      'bg-(--primary-color) text-(--text-white)':
                        rightIndex == virtualRow.index,
                      'bg-(--fill-base)': rightIndex != virtualRow.index,
                    }"
                    @blur="
                      (e) => handleContentBlur(e, contentList[virtualRow.index])
                    "
                    @focus="(e) => handleFocus(e)"
                    @blur.capture="(e) => handleBlur(e)"
                    v-html="contentList[virtualRow.index].content"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeftBold,
  ArrowRightBold,
  Download,
  Refresh,
  Switch,
} from '@element-plus/icons-vue'
import { useVirtualizer } from '@tanstack/vue-virtual'

import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { CascaderValue, ElMessage, FormInstance } from 'element-plus'

import {
  Button,
  Cascader,
  Dialog,
  Form,
  FormItem,
  Input,
  Popover,
  Tooltip,
} from '@monorepo/ui'

import {
  AudioContent,
  BAiMeetingAudio,
  extractAudioApi,
  extractContentApi,
  ExtractImportantInsightDTO,
  getAudioContentApi,
  reExtractApi,
  updateContentApi,
  UpdateContentDTO,
  UpdateContentTypeEnum,
  updateSubjectApi,
} from '@/api/oa-official-manage/aiMeeting'
import aiUrl from '@/assets/images-oa/Ai-icon.png'
import articleUrl from '@/assets/images-oa/article.png'
import { useMeetingSystemStore } from '@/store'
import eventbus from '@/utils/eventbus'

const MSStore = useMeetingSystemStore()

const visible = ref(false)
const isExtracting = ref(false)

/**
 * 会议记录，总结性的
 */
const record = ref<BAiMeetingAudio | null>(null)

// 添加新的变量用于标签页和时间线
const activeTab = ref(0)
const tabs = ref([
  { name: '章节速览' },
  { name: '发言总结' },
  { name: '要点回顾' },
  { name: '待办事项' },
])

/**
 * 语音原文内容
 */
const contentList = shallowRef<AudioContent[]>([])

// TanStack Virtual 相关配置
const containerRef = ref<HTMLElement>()

// 创建虚拟化器实例
const virtualizerInstance = useVirtualizer({
  get count() {
    return contentList.value.length
  },
  getScrollElement: () => containerRef.value || null,
  estimateSize: () => 120, // 估算高度，会根据实际内容动态调整
  overscan: 5,
})

const virtualRows = computed(() => {
  return virtualizerInstance.value.getVirtualItems()
})

// 测量元素函数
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
const searchResults = ref<{ element: HTMLElement; index: number }[]>([])
const searchTimeout = ref<number | null>(null)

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

// 执行搜索
const performSearch = () => {
  clearSearch()

  if (!form.value.search.trim()) return

  // 在所有内容中查找匹配项
  const contentElements = document.querySelectorAll(
    '.record-content .section-content [contenteditable="true"]'
  )
  let resultIndex = 0

  contentElements.forEach((element) => {
    const content = element.innerHTML
    const regex = new RegExp(escapeRegExp(form.value.search), 'gi')

    // 使用正则表达式匹配并高亮内容
    if (regex.test(content)) {
      const highlightedContent = content.replace(
        regex,
        (match) => `<span class="search-highlight">${match}</span>`
      )
      element.innerHTML = highlightedContent

      // 收集所有高亮元素
      const highlights = element.querySelectorAll('.search-highlight')
      highlights.forEach((highlight) => {
        resultIndex++
        searchResults.value.push({
          element: highlight as HTMLElement,
          index: resultIndex,
        })
      })
    }
  })

  allCount.value = searchResults.value.length
  currentIndex.value = allCount.value > 0 ? 1 : 0

  // 滚动到第一个结果
  if (allCount.value >= 1) {
    scrollToResult(1)
  }
}

// 清除搜索结果
const clearSearch = () => {
  // 移除所有高亮
  const highlights = document.querySelectorAll('.search-highlight')
  highlights.forEach((highlight) => {
    const parent = highlight.parentNode
    if (parent) {
      const text = document.createTextNode(highlight.textContent || '')
      parent.replaceChild(text, highlight)
    }
  })
  searchResults.value = []
  allCount.value = 0
  currentIndex.value = 0
}

// 转义正则表达式特殊字符
const escapeRegExp = (string: string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// 滚动到指定索引的结果
const scrollToResult = (index: number) => {
  const result = searchResults.value.find((r) => r.index === index)
  if (result) {
    result.element.scrollIntoView({ behavior: 'smooth', block: 'center' })

    // 添加当前选中样式
    searchResults.value.forEach((r) => {
      r.element.classList.remove('search-current')
    })
    result.element.classList.add('search-current')
  }
}

const handleDownload = () => {
  if (!contentList.value || contentList.value.length === 0) {
    ElMessage.warning('暂无内容可下载')
    return
  }

  // 构建文件内容
  let fileContent = ''

  contentList.value.forEach((item) => {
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
  const fileName = record.value?.fileName
    ? `${record.value.fileName.replace(/\.[^/.]+$/, '')}_原文.txt`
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

// 向前搜索
const handleSearchPrev = () => {
  if (allCount.value === 0) return

  currentIndex.value =
    currentIndex.value <= 1 ? allCount.value : currentIndex.value - 1

  scrollToResult(currentIndex.value)
}

// 向后搜索
const handleSearchNext = () => {
  if (allCount.value === 0) return

  currentIndex.value =
    currentIndex.value >= allCount.value ? 1 : currentIndex.value + 1

  scrollToResult(currentIndex.value)
}

// 替换当前匹配项
const handleReplace = () => {
  if (allCount.value === 0 || !form.value.replace) return

  const result = searchResults.value.find((r) => r.index === currentIndex.value)
  if (result) {
    result.element.textContent = form.value.replace

    // 触发内容变更
    const contentElement = findContentElementParent(result.element)
    if (contentElement) {
      // 找到对应的contentList项并更新
      const item = findContentItemByElement(contentElement)
      if (item) {
        // 保存更新的内容
        saveContentUpdate(contentElement, item)
        // 先清除搜索，再重新执行搜索，以确保没有残留的HTML标签
        setTimeout(() => {
          clearSearch()
          performSearch()
        }, 100)
      }
    }
  }
}

// 替换所有匹配项
const handleReplaceAll = async () => {
  if (allCount.value === 0 || !form.value.replace) return

  // 如果存在搜索结果，获取第一个匹配项对应的item
  if (searchResults.value.length > 0) {
    const firstElement = findContentElementParent(
      searchResults.value[0].element
    )
    const item = firstElement ? findContentItemByElement(firstElement) : null

    if (item) {
      const params = {
        audioId: item.audioId,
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

          // 先清除搜索，再重新执行搜索，以确保没有残留的HTML标签
          setTimeout(() => {
            clearSearch()
            performSearch()
          }, 100)
        }
      } catch (error) {
        console.error('替换所有内容失败', error)
      }
    }
  }
}

// 保存更新的内容
const saveContentUpdate = async (
  contentElement: HTMLElement,
  item: AudioContent
) => {
  // 使用textContent获取纯文本内容，不包含HTML标签
  const newContent =
    contentElement.textContent || contentElement.innerText || ''

  if (newContent !== item.content) {
    const params = {
      id: item.id!,
      audioId: item.audioId,
      tarData: newContent,
      type: UpdateContentTypeEnum.REPLACE_LINE_CONTENT,
    } as UpdateContentDTO

    try {
      const { status } = await updateContentApi(params)
      if (status) {
        ElMessage.success('内容更新成功')
        // 更新本地内容为纯文本
        item.content = newContent
      }
    } catch (error) {
      ElMessage.error('内容更新失败')
      console.error('更新内容失败', error)
    }
  }
}

// 查找包含元素的内容元素
const findContentElementParent = (element: HTMLElement): HTMLElement | null => {
  let current: HTMLElement | null = element

  while (current && !current.hasAttribute('contenteditable')) {
    current = current.parentElement
  }

  return current
}

// 根据内容元素查找对应的contentList项
const findContentItemByElement = (
  element: HTMLElement
): AudioContent | null => {
  // 从element向上查找，直到找到包含tidx_xxx类的元素
  let current: HTMLElement | null = element
  let tidxClass = ''

  while (current) {
    const classes = current.className.split(' ')
    const tidxClassFound = classes.find((cls) => cls.startsWith('tidx_'))

    if (tidxClassFound) {
      tidxClass = tidxClassFound
      break
    }

    current = current.parentElement
  }

  if (!tidxClass) return null

  // 从类名中提取timeIdx
  const timeIdx = parseInt(tidxClass.replace('tidx_', ''), 10)

  // 查找对应的contentList项
  return contentList.value.find((item) => item.timeIdx === timeIdx) || null
}

const formRef = ref<FormInstance>()

const handleClose = () => {
  clearSearch()
  form.value.search = ''
  form.value.replace = ''
  visible.value = false
  activeTab.value = 0
  record.value = null
  contentList.value = []
  leftIndex.value = null
  rightIndex.value = null
  clearExtractTimer()
  clearExtractTimer2()
  clearExtractAudioTimer()
  eventbus.$emit('refreshAudioList', false)
}

let extractTimer2: number | null = null

const openRecordDialog = async (r: {
  row: BAiMeetingAudio
  audioContent: AudioContent[]
}) => {
  visible.value = true
  record.value = r.row
  contentList.value = r.audioContent.map((item: AudioContent) => ({
    ...item,
    tempSpeaker: item.speaker,
    isEditing: false,
  }))
  if (!record.value.extractResultObj?.SUMMARY) {
    // 如果没有转写完成
    clearExtractTimer2()
    ElMessage.info('语音转写中...')
    extractTimer2 = setInterval(handleExtract2, 3000)
  }
}

const handleExtract2 = async () => {
  // 获取语音原文内容
  const { status, info } = await getAudioContentApi(record.value!.id!)
  // 获取文案重提取内容
  const { status: status2, info: info2 } = await extractContentApi(
    record.value!.id!
  )
  if (status && status2) {
    ElMessage.info('语音转写中...')
    contentList.value = info.map((item: AudioContent) => ({
      ...item,
      tempSpeaker: item.speaker,
      isEditing: false,
    }))
    if (info2?.SUMMARY) {
      // 转写完成
      ElMessage.success('语音转写完成')
      clearExtractTimer2()
      record.value!.extractResultObj = info2
    }
  }
}

/**
 * 获取语音原文内容
 */
const getAudioContent = async () => {
  const { status, info } = await getAudioContentApi(record.value!.id!)
  if (status) {
    contentList.value = info.map((item: AudioContent) => ({
      ...item,
      tempSpeaker: item.speaker,
      isEditing: false,
    }))
  }
}

const clearExtractTimer2 = () => {
  if (extractTimer2) {
    clearInterval(extractTimer2)
    extractTimer2 = null
  }
}

let extractTimer: number | null = null

const clearExtractTimer = () => {
  isExtracting.value = false
  if (extractTimer) {
    clearInterval(extractTimer)
    extractTimer = null
  }
}

/**
 * 文案重提取(左侧内容)
 */
const handleExtract = async () => {
  // 如果正在提取中，再次点击则停止
  if (isExtracting.value) {
    clearExtractTimer()
    ElMessage.success('已停止文案重提取')
    return
  }

  const { status } = await reExtractApi(record.value!.id!)
  if (status) {
    ElMessage.info('文案重提取中...')
    clearExtractTimer()
    isExtracting.value = true
    extractTimer = setInterval(getExtractContent, 3000)
  }
}

/**
 * 获取文案重提取内容（左侧）
 */
const getExtractContent = async () => {
  if (!record.value || !record.value.id) {
    isExtracting.value = false
    return
  }

  try {
    const { status, info } = await extractContentApi(record.value.id)
    if (status) {
      ElMessage.info('文案重提取中...')
      if (
        info &&
        info.SUMMARY &&
        info.SUMMARY !== record.value.extractResultObj?.SUMMARY
      ) {
        record.value.extractResultObj = info
        clearExtractTimer()
        ElMessage.success('文案重提取完成')
      }
    }
  } catch (error) {
    console.error('获取提取内容失败', error)
    clearExtractTimer()
  }
}

/**
 * 语音重提取(右侧内容)
 */
let extractAudioTimer: number | null = null
const extractAudioLoading = ref(false)
const handleExtractAudio = async () => {
  if (!record.value || !record.value.id) {
    return
  }

  // 如果正在提取中，再次点击则停止
  if (extractAudioLoading.value) {
    clearExtractAudioTimer()
    ElMessage.success('已停止语音重提取')
    return
  }

  const { status } = await extractAudioApi(record.value.id)
  if (!status) {
    return
  }
  ElMessage.info('语音重提取中...')
  clearExtractAudioTimer()
  extractAudioLoading.value = true
  extractAudioTimer = setInterval(fn, 3000)

  async function fn() {
    try {
      const { status, info } = await getAudioContentApi(record.value!.id!)
      if (status) {
        ElMessage.info('语音重提取中...')
        if (info && info.length && info[0].id !== contentList.value[0]?.id) {
          ElMessage.success('语音重提取完成')
          clearExtractAudioTimer()
          contentList.value = info.map((item: AudioContent) => ({
            ...item,
            tempSpeaker: item.speaker,
            isEditing: false,
          }))
        }
      }
    } catch (error) {
      console.error('语音重提取失败', error)
      clearExtractAudioTimer()
    }
  }
}

const clearExtractAudioTimer = () => {
  if (extractAudioTimer) {
    clearInterval(extractAudioTimer)
    extractAudioTimer = null
  }
  extractAudioLoading.value = false
}

const leftIndex = ref<number | null>(null)
const rightIndex = ref<number | null>(null)

// 全局点击事件处理器，用于清除activeSectionContentId
const handleGlobalClick = () => {
  leftIndex.value = null
  rightIndex.value = null
}

const handleScrollTo = (event: Event, index: number, timeIdx?: number) => {
  if (timeIdx === void 0 || timeIdx === null) {
    return
  }
  leftIndex.value = index
  // 在contentList中找到最接近tidx的item
  for (let i = 0; i < contentList.value.length; i++) {
    if (contentList.value[i].timeIdx === timeIdx) {
      rightIndex.value = i
      break
    } else if (contentList.value[i].timeIdx > timeIdx) {
      if (i === 0) {
        rightIndex.value = i
      } else {
        const prevTidx = contentList.value[i - 1].timeIdx
        const lastTidx = contentList.value[i].timeIdx
        // 判断tidx最接近prevTidx还是lastTidx
        if (timeIdx - prevTidx < lastTidx - timeIdx) {
          rightIndex.value = i - 1
        } else {
          rightIndex.value = i + 1
        }
      }
      break
    }

    if (i === contentList.value.length - 1 && rightIndex.value == null) {
      rightIndex.value = i
    }
  }

  // 阻止全局点击事件
  event?.stopPropagation()

  if (rightIndex.value !== null) {
    // 滚动到rightIndex.value对应的item
    virtualizerInstance.value.scrollToIndex(rightIndex.value, {
      align: 'center',
      behavior: 'smooth',
    })
  }
}

/**
 * 处理内容编辑的input事件
 */
const handleFocus = (e: FocusEvent) => {
  if (e.target) {
    ;(e.target as HTMLElement).style.border = '1px solid var(--primary-color)'
  }
}

const handleBlur = (e: FocusEvent) => {
  if (e.target) {
    ;(e.target as HTMLElement).style.border = '1px solid transparent'
  }
}

/**
 * 处理内容编辑的blur事件（失去焦点时）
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
    }
  }
}

const handleCascaderVisibleChange = (e: boolean, item: AudioContent) => {
  if (e) {
    // 取消之前的编辑
    contentList.value.forEach((v) => {
      if (v.timeIdx !== item.timeIdx && v.isEditing) {
        v.speaker = v.tempSpeaker
        v.isEditing = false
      }
    })
    // 开始编辑
    item.isEditing = true
  } else {
    if (item.tempSpeaker === item.speaker) {
      item.isEditing = false
    }
  }
}

const handleCascaderChange = (e: CascaderValue[], item: AudioContent) => {
  item.speaker = (e[e.length - 1] as string) || ''
  item.isEditing = true
}

const handleReplaceUser = async (item: AudioContent) => {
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
  }
}

const contentListLoading = ref(false)
const handleReplaceAllUser = async (item: AudioContent) => {
  contentListLoading.value = true
  try {
    const params = {
      id: item.id!,
      audioId: item.audioId,
      srcData: item.tempSpeaker,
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
 * 处理会议主题修改的键盘事件
 */
const handleSubjectKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    ;(e.target as HTMLElement).blur()
  }
}

/**
 * 处理会议主题失去焦点事件
 */
const handleSubjectBlur = async (e: Event) => {
  const target = e.target as HTMLElement
  if (target) {
    ;(target as HTMLElement).style.border = '1px solid transparent'
  }
  const newSubject = target.textContent?.trim() || ''

  // 验证长度
  if (newSubject.length > 100) {
    ElMessage.error('会议主题长度不能超过100字')
    // 恢复原来的主题
    target.textContent = record.value?.subject || '无会议主题，请点击修改'
    return
  }

  // 如果主题没有变化，不调用接口
  const originalSubject = record.value?.subject || ''
  if (newSubject === originalSubject) {
    return
  }

  // 调用更新接口
  if (record.value?.id) {
    try {
      const { status } = await updateSubjectApi(record.value.id, newSubject)
      if (status) {
        ElMessage.success('会议主题更新成功')
        // 更新本地数据
        if (record.value) {
          record.value.subject = newSubject
        }
      }
    } catch (error) {
      console.error('更新会议主题失败', error)
    }
  }
}

const handleSubjectFocus = (e: FocusEvent) => {
  if (e.target) {
    ;(e.target as HTMLElement).style.border = '1px solid var(--primary-color)'
  }
}

onMounted(() => {
  eventbus.$on('openRecordDialog', openRecordDialog)
  document.addEventListener('click', handleGlobalClick)
})
onBeforeUnmount(() => {
  eventbus.$off('openRecordDialog')
  document.removeEventListener('click', handleGlobalClick)
  clearExtractTimer()
  clearExtractTimer2()
  clearExtractAudioTimer()
})
</script>
<style lang="scss" scoped>
:deep(.el-dialog__header) {
  padding: 16px 32px;
}
:deep(.el-dialog__footer) {
  display: none;
}
.scroller {
  height: 100%;
  overflow-y: auto;
}
.scroller-item {
  padding: 8px 0;
}
.record-details-container {
  display: flex;
  gap: 24px;
  height: calc(100vh - 108px);
  overflow: hidden;
  width: 100%;
  background-color: var(--bg-page);
  padding: 8px 24px;
  box-sizing: border-box;
}

.title-gradient {
  width: 96px;
  text-align: center;
  background-image: linear-gradient(to right top, #57b8fb, #2f25e7);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.record-main {
  flex: 1;
  margin: 0 auto;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
  background-color: var(--bg-page);
  padding: 0 16px;
}
.record-content {
  flex: 1;
  height: 100%;
  border-left: 1px solid var(--border-dark);
  padding: 0 16px;

  .section-content {
    margin-top: 8px;
    height: calc(100% - 56px);
    overflow: hidden;
  }
}
:deep(.record-cascader) {
  .el-input {
    width: 72px;
    --el-input-placeholder-color: var(--primary-color);
    .el-input__wrapper {
      border: none;
      box-shadow: none;
      .el-input__inner {
        color: var(--primary-color);
      }
      .el-input__suffix {
        display: none;
      }
    }
  }
}

.section-header {
  background-color: var(--primary-color);
  padding: 12px 16px;
  display: flex;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  align-items: center;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  padding-left: 10px;
  line-height: 1;
}

.section-content {
  padding: 16px;
}

.summary-content {
  line-height: 1.8;
  font-size: 15px;
  text-indent: 2em;
  color: var(--text-regular);
}

.keywords-content {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 0;
}

.keyword-tag {
  background-color: var(--primary-color-9);
  color: var(--primary-color);
  padding: 8px;
  border-radius: 6px;
  font-size: 14px;
}

.navigation-tabs {
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--border-light);
  margin-bottom: 20px;
}

.nav-tab {
  padding: 10px 24px;
  cursor: pointer;
  font-size: 15px;
  position: relative;
  transition: all 0.3s;
  text-align: center;
  &::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    width: 100%;
    height: 1px;
    background-color: var(--border-dark);
  }
}

.nav-tab.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--primary-color);
}

.tab-content {
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
  padding: 16px;
}

.timeline-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
}

.timeline-item {
  display: flex;
  margin-bottom: 8px;
  position: relative;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: 72px;
  top: 32px;
  bottom: -10px;
  width: 1px;
  border-left: 1px dashed var(--primary-color);
  background-color: transparent;
}

.timeline-item:last-child::before {
  display: none;
}

.time-marker {
  position: relative;
  min-width: 76px;
  font-size: 14px;
  font-weight: 600;
  padding-top: 8px;
  &::after {
    content: '';
    position: absolute;
    right: 0;
    top: 14px;
    width: 7px;
    height: 7px;
    background-color: var(--primary-color);
    border-radius: 50%;
  }
}

.timeline-content {
  flex: 1;
  background-color: var(--primary-color-9);
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-left: 16px;
  cursor: pointer;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid var(--primary-color);
  }
  &.active {
    border: 1px solid var(--primary-color);
  }
}

.timeline-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.timeline-description {
  color: var(--text-regular);
  line-height: 1.6;
  font-size: 14px;
}

.discussion-section,
.insights-section,
.actions-section {
  height: 100%;
  overflow-y: auto;
}

.insight-item {
  margin-bottom: 8px;
  padding: 16px;
  border-radius: 8px;
  background-color: var(--primary-color-9);
  border: 1px solid transparent;
  &:hover {
    border: 1px solid var(--primary-color);
  }
  cursor: pointer;
  .insight-reply {
    padding: 4px 0;
    border-radius: 4px;
    line-height: 1.6;
    color: var(--text-regular);
  }
}

.discussion-item {
  margin-bottom: 8px;
  padding: 16px;
  border-radius: 8px;
  background-color: var(--primary-color-9);
  border: 1px solid transparent;
}

.insight-item.active {
  border: 1px solid var(--primary-color);
}

.discussion-item:last-child,
.insight-item:last-child {
  margin-bottom: 0;
}

.discussion-user {
  font-weight: 600;
  margin-bottom: 6px;
  color: var(--primary-color);
}

.discussion-content {
  color: var(--text-regular);
  line-height: 1.6;
}

.insight-time {
  font-size: 14px;
  margin-right: 12px;
}

.insight-user {
  font-weight: 600;
  color: var(--primary-color);
}

.insight-problem {
  font-weight: 600;
  margin-bottom: 4px;
  font-size: 15px;
  color: var(--text-primary);
}

.action-item {
  padding: 12px;
  background-color: var(--primary-color-9);
  border-left: 4px solid var(--primary-color);
  border-radius: 4px;
  margin-bottom: 8px;
  border-bottom: 1px solid transparent;
  border-top: 1px solid transparent;
  cursor: pointer;
  &:hover {
    border: 1px solid var(--primary-color);
    border-left: 4px solid var(--primary-color);
  }
  &.active {
    border: 1px solid var(--primary-color);
    border-left: 4px solid var(--primary-color);
  }
}

/* 搜索高亮样式 */
:deep(.search-highlight) {
  background-color: rgba(255, 255, 0, 0.4);
  border-radius: 2px;
}

:deep(.search-current) {
  background-color: var(--primary-color);
  color: white;
  border-radius: 2px;
}

@media (max-width: 768px) {
  .record-main {
    gap: 16px;
  }

  .section-header {
    padding: 10px 12px;
  }

  .section-content {
    padding: 12px;
    margin-top: 8px;
  }

  .keyword-tag {
    padding: 4px 8px;
    font-size: 12px;
  }
}
</style>

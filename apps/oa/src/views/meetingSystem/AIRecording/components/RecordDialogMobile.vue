<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      :close-on-click-modal="false"
      @close="handleClose"
      destroy-on-close
      :close-on-press-escape="!isShare"
      :show-close="!isShare"
    >
      <template #header>
        <div
          class="w-full rounded py-2 text-sm not-focus:overflow-hidden not-focus:text-ellipsis not-focus:whitespace-nowrap"
          :contenteditable="!isShare"
          @blur="handleSubjectBlur"
          @focus="handleSubjectFocus"
          @keydown="handleSubjectKeydown"
        >
          {{ record?.subject || '无会议主题，请点击修改' }}
        </div>
      </template>
      <div class="record-details-container">
        <!-- 头部tab切换 -->
        <div class="navigation-tabs">
          <div
            :class="['nav-tab', { active: activeTab === 0 }]"
            @click="activeTab = 0"
          >
            智能速览
            <sup class="title-gradient text-sm font-bold">AI</sup>
          </div>
          <div
            :class="['nav-tab', { active: activeTab === 1 }]"
            @click="activeTab = 1"
          >
            原文
          </div>
          <Button
            type="primary"
            @click="handleExtract"
            plain
            size="small"
            class="ml-auto"
            v-if="activeTab === 0 && !isShare"
          >
            <el-icon :class="{ 'is-loading': isExtracting }">
              <Refresh />
            </el-icon>
            <span>文案重提取</span>
          </Button>
          <Button
            type="primary"
            plain
            size="small"
            v-if="activeTab === 1 && !isShare"
            style="margin-left: auto"
            @click="handleExtractAudio"
          >
            <el-icon :class="{ 'is-loading': extractAudioLoading }">
              <Refresh />
            </el-icon>
            <span>语音重提取</span>
          </Button>
          <Button
            size="small"
            v-if="activeTab === 1 && !isShare"
            link
            :icon="Download"
            @click="handleDownload"
          />
        </div>

        <!-- 左侧 -->
        <div class="record-main" v-show="activeTab === 0">
          <div>
            <div class="section-title">关键词</div>
            <div class="keywords-content">
              <span
                class="keyword-tag"
                v-for="(keyword, index) in record?.extractResultObj?.KEYWORDS"
                :key="index"
              >
                {{ keyword }}
              </span>
            </div>
          </div>

          <div class="summary-section">
            <div class="section-title mb-[8px]">全文概要</div>
            <div
              class="summary-content text-sm leading-6 text-(--text-regular)"
            >
              {{ record?.extractResultObj?.SUMMARY }}
            </div>
          </div>

          <div class="tab-content">
            <!-- 章节速览内容 -->
            <div class="section-title mb-[8px]">章节速览</div>
            <div class="timeline-container">
              <div
                class="timeline-item"
                v-for="(point, index) in record?.extractResultObj
                  ?.CHAPTER_OVERVIEWS"
                :key="index"
              >
                <div
                  class="timeline-content"
                  :class="{
                    active: leftIndex === index,
                  }"
                  @click.stop="(event) => handleScrollTo(event, index, point)"
                >
                  <div class="text-xs text-(--text-regular)">
                    {{ point.TIME }}
                  </div>
                  <div class="mb-1 text-sm font-bold">{{ point.TOPIC }}</div>
                  <div class="text-xs text-(--text-regular)">
                    {{ point.CONTENT }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="tab-content">
            <!-- 发言总结内容 -->
            <div class="section-title mb-[8px]">发言总结</div>
            <div
              v-for="(point, index) in record?.extractResultObj
                ?.DISCUSSION_POINTS"
              :key="index"
              class="discussion-item"
            >
              <div class="mb-2 text-sm text-(--primary-color)">
                {{ point.USER }}
              </div>
              <div class="text-xs text-(--text-regular)">
                {{ point.CONTENT }}
              </div>
            </div>
          </div>

          <div class="tab-content">
            <!-- 要点回顾内容 -->
            <div class="section-title mb-[8px]">要点回顾</div>

            <div v-if="record?.extractResultObj?.IMPORTANT_INSIGHTS?.length">
              <div
                v-for="(insight, index) in record?.extractResultObj
                  ?.IMPORTANT_INSIGHTS"
                :key="index"
                class="insight-item"
                :class="{
                  active: leftIndex === index,
                }"
                @click.stop="(event) => handleScrollTo(event, index, insight)"
              >
                <div>
                  <span class="insight-user">{{ insight.USER }}</span>
                  <div class="mb-1 text-sm font-bold">
                    {{ insight.PROBLEM }}
                  </div>
                  <div class="insight-reply text-xs">
                    {{ insight.PROBLEM_REPLY }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="tab-content">
            <div class="section-title mb-[8px]">待办事项</div>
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
                @click.stop="(event) => handleScrollTo(event, index, action)"
              >
                {{ action.ITEM }}
              </div>
            </div>
          </div>
        </div>
        <!-- 右侧语音原文 -->
        <div class="record-content" v-show="activeTab === 1">
          <div class="section-content" v-loading="contentListLoading">
            <div
              ref="containerRef"
              class="virtual-container"
              style="height: 100%; overflow: auto"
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
                >
                  <div class="mt-3 flex h-12 items-center">
                    <Cascader
                      size="small"
                      class="record-cascader"
                      :model-value="contentList[virtualRow.index]?.speaker"
                      :options="MSStore.userSelect"
                      :placeholder="
                        contentList[virtualRow.index]?.speaker || ''
                      "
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
                          !contentList[virtualRow.index]?.isEditing,
                        'w-auto overflow-visible':
                          contentList[virtualRow.index]?.isEditing,
                      }"
                    >
                      <Button
                        type="primary"
                        size="small"
                        :disabled="
                          contentList[virtualRow.index].speaker ===
                          contentList[virtualRow.index].tempSpeaker
                        "
                        @click="
                          handleReplaceUser(contentList[virtualRow.index])
                        "
                      >
                        单个
                      </Button>
                      <Button
                        size="small"
                        :disabled="
                          contentList[virtualRow.index].speaker ===
                          contentList[virtualRow.index].tempSpeaker
                        "
                        @click="
                          handleReplaceAllUser(contentList[virtualRow.index])
                        "
                      >
                        全局
                      </Button>
                    </div>
                    <span class="text-xs">
                      {{ contentList[virtualRow.index]?.time }}
                    </span>
                  </div>
                  <div
                    :contenteditable="!isShare"
                    class="rounded-lg border border-transparent p-[8px]"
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
                    v-html="contentList[virtualRow.index]?.content"
                    @click="setAudioTime(contentList[virtualRow.index].time)"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <!-- 底部播放条，用来播放音频流 -->
        <div class="-mx-4 flex h-[32px] items-center rounded-lg px-4">
          <audio
            ref="audioRef"
            controls
            v-if="record?.filePath"
            :autoplay="false"
            name="media"
            class="w-full"
            style="height: 32px"
            @timeupdate="handleTimeUpdate"
            @seeked="handleAudioClick"
          >
            <source :src="record?.filePath" />
            您的浏览器不支持audio元素，推荐使用Chrome浏览器。
          </audio>
          <div v-else class="flex h-full w-full items-center justify-center">
            <div class="text-(--text-regular)">暂无音频文件</div>
          </div>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Download, Refresh } from '@element-plus/icons-vue'
import { useVirtualizer } from '@tanstack/vue-virtual'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { CascaderValue, ElMessage } from 'element-plus'

import { Button, Cascader, Dialog } from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import {
  AudioContent,
  BAiMeetingAudio,
  ExtractActionItemDTO,
  extractAudioApi,
  ExtractChapterOverviewDTO,
  extractContentApi,
  ExtractImportantInsightDTO,
  getAudioContentApi,
  reExtractApi,
  updateContentApi,
  UpdateContentDTO,
  UpdateContentTypeEnum,
  updateSubjectApi,
} from '@/api/oa-official-manage/aiMeeting'
import { useMeetingSystemStore } from '@/store'
import eventbus from '@/utils/eventbus'

const MSStore = useMeetingSystemStore()

const visible = ref(false)
const isExtracting = ref(false)
const audioRef = ref<HTMLAudioElement>()

/**
 * 会议记录，总结性的
 */
const record = ref<BAiMeetingAudio | null>(null)

// 添加新的变量用于标签页和时间线
const activeTab = ref(0)

/**
 * 语音原文内容
 */
const contentList = ref<AudioContent[]>([])

// 是否手动滚动原文
const isManualScroll = ref(false)

// 手动滚动定时器
let manualScrollTimer: number | null = null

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
  clearManualScrollTimer()
  eventbus.$emit('refreshAudioList', false)
}

let extractTimer2: number | null = null
const isShare = ref(false)

const openRecordDialog = async (r: {
  row: BAiMeetingAudio
  audioContent: AudioContent[]
  isShare?: boolean // 是否是分享页面使用
}) => {
  visible.value = true
  record.value = r.row
  isShare.value = r.isShare || false
  contentList.value = r.audioContent.map((item: AudioContent) => {
    // 正则匹配如果是S0、S1等S加数字开头的，则把S替换为发言人
    const processedSpeaker =
      item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
    return {
      ...item,
      speaker: processedSpeaker,
      tempSpeaker: processedSpeaker,
      isEditing: false,
    }
  })
  nextTick(() => {
    virtualizerInstance.value.scrollToIndex(0, {
      align: 'start',
    })
  })
  if (!record.value.aiExtractAt && !isShare.value) {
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
  if (extractTimer) {
    clearInterval(extractTimer)
    extractTimer = null
    isExtracting.value = false
  }
}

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
 * 获取文案重提取内容
 */
const getExtractContent = async () => {
  if (!record.value || !record.value.id) {
    isExtracting.value = false
    return
  }

  try {
    const { status, info } = await extractContentApi(record.value.id)
    if (status && info && record.value.extractResultObj) {
      ElMessage.info('文案重提取中...')
      if (info.SUMMARY !== record.value.extractResultObj.SUMMARY) {
        record.value.extractResultObj = info
        clearExtractTimer()
        ElMessage.success('文案重提取完成')
      }
    }
  } catch (error) {
    console.error('获取提取内容失败', error)
    clearExtractTimer()
    ElMessage.error('文案重提取失败')
  }
}

const leftIndex = ref<number | null>(null)
const rightIndex = ref<number | null>(null)

// 全局点击事件处理器，用于清除activeSectionContentId
const handleGlobalClick = () => {
  leftIndex.value = null
  rightIndex.value = null
}

const handleScrollTo = async (
  event: Event,
  index: number,
  item:
    | ExtractChapterOverviewDTO
    | ExtractImportantInsightDTO
    | ExtractActionItemDTO
) => {
  const { timeIdx, TIME: time } = item

  if (timeIdx === void 0 || timeIdx === null) {
    return
  }
  isManualScroll.value = false
  if (time) {
    setAudioTime(time)
  }

  activeTab.value = 1
  leftIndex.value = index
  await sleep(200)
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
      align: 'start',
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
  }
}

const contentListLoading = ref(false)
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
      srcData: srcData,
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
 * 音频时间更新事件处理器
 * @param event 时间更新事件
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
  contentList.value.find((e, index) => {
    if (index < contentList.value.length - 1) {
      if (
        e.timeIdx <= timeIdx &&
        contentList.value[index + 1].timeIdx > timeIdx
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
    rightIndex.value = findIndex

    if (isManualScroll.value) {
      return
    }
    // 滚动到对应位置
    virtualizerInstance.value.scrollToIndex(findIndex, {
      align: 'start',
      behavior: 'smooth',
    })
  }
}

const handleAudioClick = (event: Event) => {
  clearManualScrollTimer()
  isManualScroll.value = false
  handleTimeUpdate(event)
}

const setAudioTime = (time: string) => {
  if (audioRef.value) {
    audioRef.value.currentTime = timeStrToSeconds(time)
  }
}

const timeStrToSeconds = (timeStr: string): number => {
  const [hours, minutes, seconds] = timeStr.split(':').map(Number)
  return hours * 3600 + minutes * 60 + seconds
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
  clearManualScrollTimer()
})
</script>
<style lang="scss" scoped>
:deep(.el-dialog__header) {
  padding: 4px 16px;
}
:deep(.el-dialog__footer) {
  padding-top: 4px;
}

.record-details-container {
  height: calc(100vh - 108px);
  overflow: hidden;
  width: 100%;
  background-color: var(--bg-page);
  padding: 0;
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
  height: calc(100vh - 138px);
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  background-color: var(--bg-page);
  padding: 0 16px 8px;
}
.record-content {
  height: calc(100vh - 138px);
  padding: 0 16px 8px;
  overflow: hidden;
  .section-content {
    height: 100%;
    overflow: hidden;
  }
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

.section-header {
  background-color: var(--primary-color);
  padding: 12px 16px;
  display: flex;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  align-items: center;
}

.section-title {
  font-size: var(--text-16);
  margin-left: -8px;
  font-weight: 600;
  color: var(--text-primary);
}

.summary-content {
  text-indent: 2em;
}

.keywords-content {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 8px 0 0;
}

.keyword-tag {
  background-color: var(--primary-color-9);
  color: var(--primary-color);
  padding: 4px;
  border-radius: 2px;
  font-size: var(--text-12);
}

.navigation-tabs {
  display: flex;
  align-items: center;
  gap: 0;
  border-bottom: 1px solid var(--border-light);
  margin-bottom: 8px;
}

.nav-tab {
  padding: 8px 12px;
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
  border-radius: 8px;
}

.timeline-item {
  display: flex;
  margin-bottom: 4px;
  position: relative;
}

.timeline-content {
  flex: 1;
  background-color: var(--primary-color-9);
  border-radius: 4px;
  padding: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid var(--primary-color);
  }
  &.active {
    border: 1px solid var(--primary-color);
  }
}

.timeline-description {
  color: var(--text-regular);
  line-height: 1.6;
  font-size: 14px;
}

.insight-item {
  margin-bottom: 4px;
  padding: 8px;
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
  margin-bottom: 4px;
  padding: 8px;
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

.insight-user {
  color: var(--primary-color);
}

.insight-problem {
  margin-bottom: 4px;
  color: var(--text-primary);
}

.action-item {
  padding: 8px 12px;
  background-color: var(--primary-color-9);
  border-left: 4px solid var(--primary-color);
  border-radius: 4px;
  margin-bottom: 4px;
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
</style>

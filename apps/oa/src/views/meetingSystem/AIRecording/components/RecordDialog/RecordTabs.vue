<template>
  <div class="record-main">
    <div class="navigation-tabs">
      <div class="navigation-tabs-left">
        <div
          v-for="(tab, index) in filteredTabs"
          :key="index"
          :class="['nav-tab', { active: activeTab === getTabIndex(index) }]"
          @click="activeTab = getTabIndex(index)"
        >
          <span class="mr-2">{{ tab.name }}</span>
          <Button
            type="primary"
            @click.stop="handleReExtractSummary(tab.type)"
            link
            v-if="!isShare && tab.type"
          >
            <el-icon
              :class="{
                'is-loading': loadings[tab.type],
              }"
            >
              <Refresh />
            </el-icon>
          </Button>
        </div>
      </div>
      <div class="navigation-tabs-right">
        <Button
          type="primary"
          @click="handleReExtractSummary()"
          plain
          v-if="!isShare"
        >
          <el-icon :class="{ 'is-loading': isExtracting }">
            <Refresh />
          </el-icon>
          <span>AI总结</span>
        </Button>
      </div>
    </div>

    <!-- 会议概要 -->
    <div class="tab-content" v-if="activeTab === 0">
      <div class="meeting-summary-content">
        <!-- 会议信息 -->
        <div v-if="!isShare" class="summary-section">
          <div class="mb-3 flex items-center gap-1">
            <img :src="aiUrl" alt="ai" class="h-[20px] w-[20px]" />
            <div class="section-title title-gradient">会议信息</div>
          </div>
          <div class="mt-2 flex flex-col gap-3" v-if="record?.meetingData">
            <div class="flex items-start text-[15px] leading-[1.8]">
              <span class="min-w-[80px] flex-shrink-0 text-(--text-regular)">
                会议标题：
              </span>
              <span class="flex-1 text-(--text-primary)">
                {{ record.meetingData.title }}
              </span>
            </div>
            <div class="flex items-start text-[15px] leading-[1.8]">
              <span class="min-w-[80px] flex-shrink-0 text-(--text-regular)">
                会议时间：
              </span>
              <span class="flex-1 text-(--text-primary)">
                {{ record.meetingData.date }}
              </span>
            </div>
            <div class="flex items-start text-[15px] leading-[1.8]">
              <span class="min-w-[80px] flex-shrink-0 text-(--text-regular)">
                会议地点：
              </span>
              <span class="flex-1 text-(--text-primary)">
                {{ record.meetingData.location }}
              </span>
            </div>
            <div
              class="flex items-start text-[15px] leading-[1.8]"
              v-if="record.meetingData.hostUser"
            >
              <span class="min-w-[80px] flex-shrink-0 text-(--text-regular)">
                主持人：
              </span>
              <div class="flex flex-1 flex-wrap gap-[10px]">
                <span class="keyword-tag">
                  {{ record.meetingData.hostUser }}
                </span>
              </div>
            </div>
            <div
              class="flex items-start text-[15px] leading-[1.8]"
              v-if="record.meetingData.joinUserList?.length"
            >
              <span class="min-w-[80px] flex-shrink-0 text-(--text-regular)">
                参会人员：
              </span>
              <div class="flex flex-1 flex-wrap gap-[10px]">
                <span
                  class="keyword-tag"
                  v-for="(user, index) in record.meetingData.joinUserList"
                  :key="index"
                >
                  {{ user }}
                </span>
              </div>
            </div>
          </div>
          <div
            v-else
            class="mt-2 flex flex-col items-center justify-center gap-3 py-4"
          >
            <span class="text-(--text-regular)">
              会议信息为空，请先关联会议
            </span>
            <Button
              type="primary"
              size="small"
              v-if="!isShare && record?.id"
              @click="openMeetingSelect"
            >
              关联会议
            </Button>
          </div>
        </div>

        <!-- 关键词 -->
        <div class="summary-section">
          <div class="mb-3 flex items-center gap-1">
            <img :src="aiUrl" alt="ai" class="h-[20px] w-[20px]" />
            <div class="section-title title-gradient flex items-center gap-2">
              <span>关键词</span>
              <Button
                type="primary"
                @click.stop="handleReExtractSummary(ReExtractTypeEnum.KEYWORDS)"
                link
                v-if="!isShare"
              >
                <el-icon :class="{ 'is-loading': loadings['KEYWORDS'] }">
                  <Refresh />
                </el-icon>
              </Button>
            </div>
          </div>
          <div class="keywords-content">
            <template v-if="record?.extractResultObj?.KEYWORDS?.length">
              <span
                class="keyword-tag"
                v-for="(keyword, index) in record?.extractResultObj?.KEYWORDS"
                :key="index"
                @click.stop="handleKeywordClick(keyword)"
                :contenteditable="!isShare"
                @blur="
                  (e) =>
                    handleSummaryBlur(
                      e,
                      record!.extractResultObj!.KEYWORDS!,
                      index
                    )
                "
              >
                {{ keyword }}
              </span>
            </template>
            <LoadingSkeleton v-else-if="!record?.aiExtractAt" :height="56">
              关键词生成中...
            </LoadingSkeleton>
          </div>
        </div>

        <!-- 全文概要 -->
        <div class="summary-section">
          <div class="mb-3 flex items-center gap-1">
            <img :src="aiUrl" alt="ai" class="h-[20px] w-[20px]" />
            <div class="section-title title-gradient flex items-center gap-2">
              <span>全文概要</span>
              <Button
                type="primary"
                @click.stop="handleReExtractSummary(ReExtractTypeEnum.SUMMARY)"
                link
                v-if="!isShare"
              >
                <el-icon :class="{ 'is-loading': loadings['SUMMARY'] }">
                  <Refresh />
                </el-icon>
              </Button>
            </div>
          </div>
          <div
            v-if="record?.extractResultObj?.SUMMARY"
            class="summary-content mt-2"
            :contenteditable="!isShare"
            @blur="
              (e) => handleSummaryBlur(e, record!.extractResultObj!, 'SUMMARY')
            "
          >
            {{ record?.extractResultObj?.SUMMARY }}
          </div>
          <LoadingSkeleton v-else-if="!record?.aiExtractAt" :height="80">
            概要生成中...
          </LoadingSkeleton>
        </div>
      </div>
    </div>

    <!-- 章节速览 -->
    <div class="tab-content" v-else-if="activeTab === 1">
      <div class="timeline-container">
        <template v-if="record?.extractResultObj?.CHAPTER_OVERVIEWS?.length">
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
              @click.stop="(event) => handleScrollTo(event, index, point)"
            >
              <div
                class="timeline-title"
                :contenteditable="!isShare"
                @blur="(e) => handleSummaryBlur(e, point, 'TOPIC')"
              >
                {{ point.TOPIC }}
              </div>
              <div
                class="timeline-description"
                :contenteditable="!isShare"
                @blur="(e) => handleSummaryBlur(e, point, 'CONTENT')"
              >
                {{ point.CONTENT }}
              </div>
            </div>
          </div>
        </template>
        <LoadingSkeleton v-else-if="!record?.aiExtractAt" class="!h-full">
          章节速览生成中...
        </LoadingSkeleton>
      </div>
    </div>

    <!-- 发言总结 -->
    <div class="tab-content" v-else-if="activeTab === 2">
      <div class="discussion-section">
        <template v-if="record?.extractResultObj?.DISCUSSION_POINTS?.length">
          <div
            v-for="(point, index) in record?.extractResultObj
              ?.DISCUSSION_POINTS"
            :key="index"
            class="discussion-item"
          >
            <div class="flex items-center gap-4">
              <div class="discussion-user" v-if="isShare">
                {{ point.USER }}
              </div>
              <Cascader
                v-else
                class="record-summary-cascader"
                :model-value="point.USER"
                :options="userSelect"
                :placeholder="point.USER || ''"
                :show-all-levels="false"
                filterable
                :props="{
                  value: 'label',
                  label: 'label',
                }"
                @change="
                  (e: CascaderValue | CascaderValue[]) =>
                    changeUser(Array.isArray(e) ? e : [e], point)
                "
              />

              <div
                class="discussion-content"
                :contenteditable="!isShare"
                @blur="(e) => handleSummaryBlur(e, point, 'CONTENT')"
              >
                {{ point.CONTENT }}
              </div>
            </div>
          </div>
        </template>
        <LoadingSkeleton v-else-if="!record?.aiExtractAt" class="!h-full">
          发言总结生成中...
        </LoadingSkeleton>
      </div>
    </div>

    <!-- 要点回顾 -->
    <div class="tab-content" v-else-if="activeTab === 3">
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
          @click.stop="(event) => handleScrollTo(event, index, insight)"
        >
          <div class="flex gap-4">
            <div
              class="h-[24px] min-w-[48px] rounded bg-(--fill-blank) text-center leading-[24px] text-(--primary-color) italic"
            >
              要点
            </div>
            <div>
              <div
                class="insight-problem"
                :contenteditable="!isShare"
                @blur="(e) => handleSummaryBlur(e, insight, 'PROBLEM')"
              >
                {{ insight.PROBLEM }}
              </div>
              <div
                class="insight-reply"
                :contenteditable="!isShare"
                @blur="(e) => handleSummaryBlur(e, insight, 'PROBLEM_REPLY')"
              >
                {{ insight.PROBLEM_REPLY }}
              </div>
              <div class="flex">
                <div v-for="(user, i) in insight.USER?.split(',')" :key="i">
                  <div class="discussion-user mr-2 !w-auto" v-if="isShare">
                    {{ user }}
                  </div>
                  <Cascader
                    v-else
                    class="record-summary-cascader"
                    :class="{
                      '!w-[36px]': user.length === 2,
                      '!w-[48px]': user.length === 3,
                      '!w-[58px]': user.length === 4,
                      '!w-[68px]': user.length === 5,
                    }"
                    :model-value="user"
                    :options="userSelect"
                    :placeholder="user || ''"
                    :show-all-levels="false"
                    filterable
                    :props="{
                      value: 'label',
                      label: 'label',
                    }"
                    @change="
                      (e: CascaderValue | CascaderValue[]) =>
                        changeMultiUser(Array.isArray(e) ? e : [e], insight, i)
                    "
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <LoadingSkeleton v-else-if="!record?.aiExtractAt" class="!h-full">
        要点回顾生成中...
      </LoadingSkeleton>
    </div>

    <!-- 待办事项内容 -->
    <div class="tab-content" v-else-if="activeTab === 4">
      <div
        class="actions-section"
        v-if="
          record?.extractResultObj?.ACTION_ITEMS &&
          record?.extractResultObj?.ACTION_ITEMS.length
        "
      >
        <div
          v-for="(action, index) in record?.extractResultObj?.ACTION_ITEMS"
          :key="index"
          class="action-item"
          :class="{
            active: leftIndex === index,
          }"
          @click.stop="(event) => handleScrollTo(event, index, action)"
          :contenteditable="!isShare"
          @blur="(e) => handleSummaryBlur(e, action, 'ITEM')"
        >
          {{ action.ITEM }}
        </div>
      </div>
      <LoadingSkeleton v-else-if="!record?.aiExtractAt" class="!h-full">
        待办事项生成中...
      </LoadingSkeleton>
    </div>

    <!-- 会议纪要 -->
    <div
      class="tab-content -mt-[16px] flex flex-col"
      v-else-if="activeTab === 5"
    >
      <div class="min-h-0 flex-1">
        <MeetingMinutes
          :meeting-summary-md="meetingSummaryMd"
          :record="record"
          :is-share="isShare"
          :key="record?.id"
        />
      </div>
    </div>

    <!-- 会议原文 - 移动端显示 -->
    <div class="tab-content" v-else-if="activeTab === 6 && isMobile">
      <RecordContent
        class="mobile-mode"
        :content-list="contentList"
        :is-share="isShare"
        :record="record"
        :user-select="userSelect"
        :right-index="rightIndex"
        @update:content-list="emit('update:content-list', $event)"
        @update:right-index="emit('update:right-index', $event)"
        @set-audio-time="emit('set-audio-time', $event)"
        ref="recordContentRef"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'
import {
  AudioContent,
  BAiMeetingAudio,
  ExtractActionItemDTO,
  ExtractChapterOverviewDTO,
  extractContentApi,
  ExtractDiscussionPointDTO,
  ExtractImportantInsightDTO,
  meetingSummaryMdApi,
  reExtractApi,
  ReExtractTypeEnum,
  updateExtractContentApi,
} from '@oa/api/space-cloud-office-platform/aiMeeting'
import aiUrl from '@oa/assets/images-oa/Ai-icon.png'
import eventbus from '@oa/utils/eventbus'
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { CascaderValue, ElMessage, ElMessageBox } from 'element-plus'

import { Button, Cascader, LoadingSkeleton } from '@monorepo/ui'

import MeetingMinutes from '../MeetingMinutes.vue'
import RecordContent from './RecordContent.vue'

interface Props {
  record: BAiMeetingAudio | null
  isShare: boolean
  userSelect: any[]
  contentList: AudioContent[]
  rightIndex: number | null
  isMobile: boolean
}

interface Emits {
  (e: 'update:left-index', value: number | null): void
  (e: 'update:meeting-summary-md', value: string): void
  (e: 'keyword-click', keyword: string): void
  (e: 'scroll-to', time: string, contentIndex: number | null): void
  (e: 'update:content-list', value: AudioContent[]): void
  (e: 'update:right-index', value: number | null): void
  (e: 'set-audio-time', time: string, contentIndex?: number): void
}

const props = withDefaults(defineProps<Props>(), {
  rightIndex: null,
  isMobile: false,
})
const emit = defineEmits<Emits>()

// RecordContent 组件引用（移动端使用）
const recordContentRef = ref<InstanceType<typeof RecordContent>>()

// 添加新的变量用于标签页和时间线
const activeTab = ref(0)
const tabs = ref([
  {
    name: '会议概要',
    type: undefined,
  },
  {
    name: '章节速览',
    type: ReExtractTypeEnum.CHAPTER_OVERVIEWS,
  },
  {
    name: '发言总结',
    type: ReExtractTypeEnum.DISCUSSION_POINTS,
  },
  {
    name: '要点回顾',
    type: ReExtractTypeEnum.IMPORTANT_INSIGHTS,
  },
  {
    name: '待办事项',
    type: ReExtractTypeEnum.ACTION_ITEMS,
  },
  {
    name: '会议纪要',
    type: ReExtractTypeEnum.MEETING_SUMMARY,
  },
  {
    name: '会议原文',
    type: undefined,
  },
])

/**
 * 过滤后的 tabs，移动端显示所有 tab，PC 端隐藏"会议原文" tab
 */
const filteredTabs = computed(() => {
  if (props.isMobile) {
    return tabs.value
  }
  // PC 端：过滤掉"会议原文" tab（索引 6）
  return tabs.value.filter((_, index) => index !== 6)
})

/**
 * 获取实际的 tab 索引
 * 在 PC 端，由于过滤掉了"会议原文" tab，需要映射回原始索引
 * @param filteredIndex 过滤后的索引
 * @returns 原始索引
 */
const getTabIndex = (filteredIndex: number) => {
  if (props.isMobile) {
    // 移动端：直接返回索引
    return filteredIndex
  }
  // PC 端：需要映射索引，因为过滤掉了索引 6
  // 如果 filteredIndex >= 6，需要加 1
  return filteredIndex >= 6 ? filteredIndex + 1 : filteredIndex
}

/**
 * 根据提取类型获取对应的中文名称
 */
const getName = (type?: ReExtractTypeEnum) => {
  if (!type) return 'AI总结'
  const maps = {
    [ReExtractTypeEnum.KEYWORDS]: '关键词',
    [ReExtractTypeEnum.SUMMARY]: '全文概要',
    [ReExtractTypeEnum.CHAPTER_OVERVIEWS]: '章节速览',
    [ReExtractTypeEnum.DISCUSSION_POINTS]: '发言总结',
    [ReExtractTypeEnum.IMPORTANT_INSIGHTS]: '要点回顾',
    [ReExtractTypeEnum.ACTION_ITEMS]: '待办事项',
    [ReExtractTypeEnum.MEETING_SUMMARY]: '会议纪要',
  }
  return maps[type] || ''
}

const meetingSummaryMd = ref('')
const meetingSummaryMdLoading = ref(false)

/**
 * 获取会议纪要Markdown内容
 */
const getMeetingSummaryMd = async (isUpdate?: boolean) => {
  if (!props.record?.id) {
    meetingSummaryMd.value = ''
    return
  }
  if (isUpdate) {
    ElMessage.info('会议纪要重提取中...')
  }
  meetingSummaryMdLoading.value = true
  try {
    const { status, info } = await meetingSummaryMdApi(props.record.id!)
    if (status) {
      meetingSummaryMd.value = info || ''
      emit('update:meeting-summary-md', meetingSummaryMd.value)
      if (isUpdate && info) {
        clearSummaryExtractionTimer()
        ElMessage.success('会议纪要更新成功')
      }
    }
  } catch (error) {
    console.error('获取提取内容失败', error)
    clearSummaryExtractionTimer()
  } finally {
    meetingSummaryMdLoading.value = false
  }
}

watch(
  () => activeTab.value,
  () => {
    if (activeTab.value === 5) {
      getMeetingSummaryMd()
    }
  }
)

const leftIndex = ref<number | null>(null)

/**
 * 处理关键词点击事件
 */
const handleKeywordClick = (keyword: string) => {
  // 移动端：切换到会议原文 tab（索引6）
  if (props.isMobile) {
    activeTab.value = 6
  }
  emit('keyword-click', keyword)
}

/**
 * 打开关联会议选择对话框
 */
const openMeetingSelect = () => {
  if (props.record?.id) {
    eventbus.$emit('openMeetingSelectDialog', props.record.id)
  }
}

/** 摘要提取轮询定时器 */
let summaryExtractionTimer: number | null = null
const isExtracting = ref(false)
const loadings = ref<{
  [key in ReExtractTypeEnum]: boolean
}>({
  KEYWORDS: false,
  SUMMARY: false,
  CHAPTER_OVERVIEWS: false,
  DISCUSSION_POINTS: false,
  IMPORTANT_INSIGHTS: false,
  ACTION_ITEMS: false,
  MEETING_SUMMARY: false,
})

/**
 * 清除摘要提取定时器
 */
const clearSummaryExtractionTimer = () => {
  isExtracting.value = false
  loadings.value = {
    KEYWORDS: false,
    SUMMARY: false,
    CHAPTER_OVERVIEWS: false,
    DISCUSSION_POINTS: false,
    IMPORTANT_INSIGHTS: false,
    ACTION_ITEMS: false,
    MEETING_SUMMARY: false,
  }
  if (summaryExtractionTimer) {
    clearInterval(summaryExtractionTimer)
    summaryExtractionTimer = null
  }
}

/**
 * 文案重提取(左侧内容)
 */
const currentExtractType = ref<ReExtractTypeEnum>()

/**
 * 处理文案AI内容重提取（左侧摘要内容）
 */
const handleReExtractSummary = async (type?: ReExtractTypeEnum) => {
  currentExtractType.value = type

  // 如果正在提取中，再次点击则停止
  if (isExtracting.value && !type) {
    clearSummaryExtractionTimer()
    ElMessage.success(`已停止提取AI总结`)
    return
  }
  if (type && loadings.value[type]) {
    clearSummaryExtractionTimer()
    ElMessage.success(`已停止提取${getName(type)}`)
    return
  }

  // 添加确认对话框
  const typeName = getName(type)
  try {
    await ElMessageBox.confirm(
      `确定要重新生成${typeName}吗？重新生成将覆盖当前内容。`,
      '确认重新生成',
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

  clearSummaryExtractionTimer()

  const { status } = await reExtractApi(props.record!.id!, type)
  if (status) {
    clearSummaryExtractionTimer()

    if (type) {
      loadings.value[type] = true
    } else {
      isExtracting.value = true
    }

    if (type === ReExtractTypeEnum.MEETING_SUMMARY) {
      getMeetingSummaryMd(true)
      summaryExtractionTimer = setInterval(() => {
        getMeetingSummaryMd(true)
      }, 3000)
    } else {
      checkSummaryExtractionProgress()
      summaryExtractionTimer = setInterval(checkSummaryExtractionProgress, 3000)
    }
  }
}

/**
 * 检查文案AI内容提取进度（左侧摘要）
 */
const checkSummaryExtractionProgress = async () => {
  if (!props.record || !props.record.id) {
    isExtracting.value = false
    return
  }

  try {
    const { status, info } = await extractContentApi(props.record.id)
    if (status) {
      ElMessage.info(`${getName(currentExtractType.value)}重提取中...`)
      if (!currentExtractType.value) {
        props.record.extractResultObj = info || {}
        meetingSummaryMd.value = info?.meetingSummaryMd || ''
        emit('update:meeting-summary-md', meetingSummaryMd.value)
        if (info && info.SUMMARY) {
          clearSummaryExtractionTimer()
          ElMessage.success(`${getName(currentExtractType.value)}重提取完成`)
        }
      } else {
        props.record.extractResultObj = Object.assign(
          {},
          props.record.extractResultObj,
          {
            [currentExtractType.value]: info[currentExtractType.value],
          }
        )
        if (info && info[currentExtractType.value]) {
          clearSummaryExtractionTimer()
          ElMessage.success(`${getName(currentExtractType.value)}重提取完成`)
        }
      }
    }
  } catch (error) {
    console.error('获取提取内容失败', error)
    clearSummaryExtractionTimer()
  }
}

/**
 * 处理从左侧内容点击跳转到原文对应位置
 */
const handleScrollTo = (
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

  let targetRightIndex: number | null = null
  for (let i = 0; i < props.contentList.length; i++) {
    if (props.contentList[i].timeIdx === timeIdx) {
      targetRightIndex = i
      break
    } else if (props.contentList[i].timeIdx > timeIdx) {
      if (i === 0) {
        targetRightIndex = i
      } else {
        const prevTidx = props.contentList[i - 1].timeIdx
        const lastTidx = props.contentList[i].timeIdx
        if (timeIdx - prevTidx < lastTidx - timeIdx) {
          targetRightIndex = i - 1
        } else {
          targetRightIndex = i + 1
        }
      }
      break
    }

    if (i === props.contentList.length - 1 && targetRightIndex == null) {
      targetRightIndex = i
    }
  }

  leftIndex.value = index
  emit('update:left-index', index)

  if (time && targetRightIndex !== null) {
    emit('scroll-to', time, targetRightIndex)
  }

  event?.stopPropagation()
}

/**
 * 处理摘要内容编辑失去焦点事件
 */
const handleSummaryBlur = async (
  e: Event,
  item: any,
  key:
    | 'CONTENT'
    | 'TOPIC'
    | 'PROBLEM'
    | 'PROBLEM_REPLY'
    | 'ITEM'
    | 'SUMMARY'
    | number
) => {
  const target = e.target as HTMLElement
  const newContent = target.textContent || target.innerText || ''
  if (item[key] === newContent) return
  const _extractResultObj = cloneDeep(props.record?.extractResultObj)
  try {
    item[key] = newContent
    const { status } = await updateExtractContentApi({
      ...props.record!.extractResultObj!,
      dataId: props.record!.id!,
    })
    if (status) {
      ElMessage.success('更新成功')
    } else {
      if (props.record) {
        props.record.extractResultObj = _extractResultObj
      }
    }
  } catch {
    if (props.record) {
      props.record.extractResultObj = _extractResultObj
    }
  }
}

/**
 * 修改发言总结中的发言人
 */
const changeUser = async (
  e: CascaderValue[],
  item: ExtractDiscussionPointDTO
) => {
  const oldUSER = item.USER
  item.USER = (e[e.length - 1] as string) || ''
  try {
    const { status } = await updateExtractContentApi({
      ...props.record!.extractResultObj!,
      dataId: props.record!.id!,
    })
    if (status) {
      ElMessage.success('更新成功')
    } else {
      item.USER = oldUSER
    }
  } catch (error) {
    item.USER = oldUSER
  }
}

/**
 * 修改要点回顾中的多个发言人
 */
const changeMultiUser = async (
  e: CascaderValue[],
  item: ExtractImportantInsightDTO,
  i: number
) => {
  const oldUSER = item.USER
  const userList = item.USER!.split(',')
  userList[i] = (e[e.length - 1] as string) || ''
  item.USER = userList.join(',')
  try {
    const { status } = await updateExtractContentApi({
      ...props.record!.extractResultObj!,
      dataId: props.record!.id!,
    })
    if (status) {
      ElMessage.success('更新成功')
    } else {
      item.USER = oldUSER
    }
  } catch (error) {
    item.USER = oldUSER
  }
}

// 暴露方法给父组件
defineExpose({
  setLeftIndex: (index: number | null) => {
    leftIndex.value = index
  },
  // 暴露 RecordContent 的方法，用于移动端
  setSearchKeyword: (keyword: string) => {
    if (props.isMobile && recordContentRef.value) {
      recordContentRef.value.setSearchKeyword?.(keyword)
    }
  },
  scrollToIndex: (index: number) => {
    if (props.isMobile && recordContentRef.value) {
      recordContentRef.value.scrollToIndex?.(index)
    }
  },
  handleTimeUpdate: (event: Event) => {
    if (props.isMobile && recordContentRef.value) {
      recordContentRef.value.handleTimeUpdate?.(event)
    }
  },
})

onBeforeUnmount(() => {
  clearSummaryExtractionTimer()
})
</script>

<style lang="scss" scoped>
.record-main {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: 100%;
  background-color: var(--bg-page);
  padding: 8px 24px;
  box-sizing: border-box;
  color: var(--text-primary);

  // 移动端：移除 padding
  @media (max-width: 768px) {
    padding: 0;
  }
}

.navigation-tabs {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0;
  border-bottom: 1px solid var(--border-lighter);
  margin-bottom: 0px;
  // 移动端：允许横向滚动
  @media (max-width: 768px) {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    &::-webkit-scrollbar {
      display: none;
    }
  }
}

.navigation-tabs-left {
  display: flex;
  gap: 0;
  // 移动端：防止换行，允许横向滚动
  @media (max-width: 768px) {
    flex-wrap: nowrap;
    min-width: max-content;
  }
}

.navigation-tabs-right {
  display: flex;
  align-items: center;
  padding: 10px 24px;
}

.nav-tab {
  padding: 10px 24px;
  cursor: pointer;
  font-size: 15px;
  position: relative;
  transition: all 0.3s;
  text-align: center;
  display: flex;
  align-items: center;
  // 移动端：防止文字换行，保持单行显示
  @media (max-width: 768px) {
    white-space: nowrap;
    flex-shrink: 0;
    padding: 10px 16px;
  }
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
  padding: 4px 16px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;

  // 移动端：移除 padding
  @media (max-width: 768px) {
    padding: 16px 0 0 0;
  }
}

.meeting-summary-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: min-content;
}

.summary-section {
  display: flex;
  flex-direction: column;
}

.timeline-container {
  display: flex;
  flex-direction: column;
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
  line-height: 1.6;
  font-size: 14px;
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
  width: 64px;
  margin-bottom: 6px;
  white-space: nowrap;
  color: var(--primary-color);
}

.discussion-content {
  line-height: 1.6;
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
  padding: 12px 0 4px 16px;
}

.summary-content {
  line-height: 1.8;
  font-size: 15px;
  text-indent: 2em;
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
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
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

:deep(.record-summary-cascader) {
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
</style>

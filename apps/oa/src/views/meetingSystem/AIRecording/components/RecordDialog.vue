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
          class="record-subject-header"
          :contenteditable="!isShare"
          @blur="handleSubjectBlur"
          @focus="handleSubjectFocus"
          @keydown="handleSubjectKeydown"
        >
          {{ displaySubject }}
        </div>
      </template>
      <div class="record-details-container">
        <!-- 左侧 -->
        <div class="record-main">
          <div class="navigation-tabs">
            <div class="navigation-tabs-left">
              <div
                v-for="(tab, index) in tabs"
                :key="index"
                :class="['nav-tab', { active: activeTab === index }]"
                @click="activeTab = index"
              >
                <span class="mr-2">{{ tab.name }}</span>
                <Button
                  type="primary"
                  @click.stop="handleReExtractSummary(tab.type)"
                  link
                  v-if="!isShare && tab.type"
                  :disabled="
                    tab.type === ReExtractTypeEnum.MEETING_SUMMARY &&
                    activeTab !== 5
                  "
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
              <div class="summary-section">
                <div class="mb-3 flex items-center gap-1">
                  <img :src="aiUrl" alt="ai" class="h-[20px] w-[20px]" />
                  <div class="section-title title-gradient">会议信息</div>
                </div>
                <div
                  class="mt-2 flex flex-col gap-3"
                  v-if="record?.meetingData"
                >
                  <div class="flex items-start text-[15px] leading-[1.8]">
                    <span
                      class="min-w-[80px] flex-shrink-0 text-(--text-regular)"
                    >
                      会议标题：
                    </span>
                    <span class="flex-1 text-(--text-primary)">
                      {{ record.meetingData.title }}
                    </span>
                  </div>
                  <div class="flex items-start text-[15px] leading-[1.8]">
                    <span
                      class="min-w-[80px] flex-shrink-0 text-(--text-regular)"
                    >
                      会议时间：
                    </span>
                    <span class="flex-1 text-(--text-primary)">
                      {{ record.meetingData.date }}
                    </span>
                  </div>
                  <div class="flex items-start text-[15px] leading-[1.8]">
                    <span
                      class="min-w-[80px] flex-shrink-0 text-(--text-regular)"
                    >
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
                    <span
                      class="min-w-[80px] flex-shrink-0 text-(--text-regular)"
                    >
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
                    <span
                      class="min-w-[80px] flex-shrink-0 text-(--text-regular)"
                    >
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
                  <div class="section-title title-gradient">
                    <span class="mr-2">关键词</span>
                    <Button
                      type="primary"
                      @click.stop="
                        handleReExtractSummary(ReExtractTypeEnum.KEYWORDS)
                      "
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
                      v-for="(keyword, index) in record?.extractResultObj
                        ?.KEYWORDS"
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
                  <LoadingSkeleton
                    v-else-if="!record?.aiExtractAt"
                    :height="56"
                  >
                    关键词生成中...
                  </LoadingSkeleton>
                </div>
              </div>

              <!-- 全文概要 -->
              <div class="summary-section">
                <div class="mb-3 flex items-center gap-1">
                  <img :src="aiUrl" alt="ai" class="h-[20px] w-[20px]" />
                  <div class="section-title title-gradient">全文概要</div>
                  <Button
                    type="primary"
                    @click.stop="
                      handleReExtractSummary(ReExtractTypeEnum.SUMMARY)
                    "
                    link
                    v-if="!isShare"
                  >
                    <el-icon :class="{ 'is-loading': loadings['SUMMARY'] }">
                      <Refresh />
                    </el-icon>
                  </Button>
                </div>
                <div
                  v-if="record?.extractResultObj?.SUMMARY"
                  class="summary-content mt-2"
                  :contenteditable="!isShare"
                  @blur="
                    (e) =>
                      handleSummaryBlur(e, record!.extractResultObj!, 'SUMMARY')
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
                    <div class="discussion-user" v-if="isShare">
                      {{ point.USER }}
                    </div>
                    <Cascader
                      v-else
                      class="record-summary-cascader"
                      :model-value="point.USER"
                      :options="MSStore.userSelect"
                      :placeholder="point.USER || ''"
                      :show-all-levels="false"
                      filterable
                      :props="{
                        value: 'label',
                        label: 'label',
                      }"
                      @change="(e) => changeUser(e as CascaderValue[], point)"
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
                      @blur="
                        (e) => handleSummaryBlur(e, insight, 'PROBLEM_REPLY')
                      "
                    >
                      {{ insight.PROBLEM_REPLY }}
                    </div>
                    <div class="flex">
                      <div
                        v-for="(user, i) in insight.USER?.split(',')"
                        :key="i"
                      >
                        <div
                          class="discussion-user mr-2 !w-auto"
                          v-if="isShare"
                        >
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
                          :options="MSStore.userSelect"
                          :placeholder="user || ''"
                          :show-all-levels="false"
                          filterable
                          :props="{
                            value: 'label',
                            label: 'label',
                          }"
                          @change="
                            (e) =>
                              changeMultiUser(e as CascaderValue[], insight, i)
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
                v-for="(action, index) in record?.extractResultObj
                  ?.ACTION_ITEMS"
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
        </div>

        <!-- 语音原文 -->
        <div class="record-content">
          <div class="flex h-[24px] items-center gap-3 pl-4">
            <img :src="articleUrl" class="h-[20px] w-[20px]" />
            <div class="title-gradient text-xl font-bold">原文</div>
            <div style="margin-left: auto">
              <Button
                type="primary"
                plain
                @click.stop="handleReTranscribeAudio"
                v-if="!isShare"
              >
                <el-icon :class="{ 'is-loading': extractAudioLoading }">
                  <Refresh />
                </el-icon>
                <span>录音转写</span>
              </Button>
            </div>
            <Tooltip content="分享" v-if="!isShare">
              <Button link :icon="Share" @click.stop="handShare" />
            </Tooltip>
            <Tooltip content="下载原文">
              <Button link :icon="Download" @click.stop="handleDownload" />
            </Tooltip>
            <Popover
              placement="bottom-end"
              width="380"
              trigger="hover"
              v-model:visible="popoverVisible"
            >
              <template #reference>
                <Button link :icon="Switch" @click.stop />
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
                    <div
                      class="discussion-user mr-2 !mb-0 !w-auto"
                      v-if="isShare"
                    >
                      {{ contentList[virtualRow.index].speaker }}
                    </div>
                    <Cascader
                      v-else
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
                    @blur="
                      (e) => handleContentBlur(e, contentList[virtualRow.index])
                    "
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
      </div>
      <template #footer v-if="!isShare">
        <!-- 底部播放条，用来播放音频流 -->
        <div class="mx-[52px] flex h-[48px] items-center rounded-lg px-4">
          <audio
            ref="audioRef"
            controls
            v-if="record?.filePath"
            :autoplay="false"
            name="media"
            class="w-full"
            style="height: 48px"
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
import {
  ArrowLeftBold,
  ArrowRightBold,
  Download,
  Refresh,
  Share,
  Switch,
} from '@element-plus/icons-vue'
import {
  AudioContent,
  BAiMeetingAudio,
  ExtractActionItemDTO,
  extractAudioApi,
  ExtractChapterOverviewDTO,
  extractContentApi,
  ExtractDiscussionPointDTO,
  ExtractImportantInsightDTO,
  generateShareParamsApi,
  getAiMeetingListApi,
  getAudioContentApi,
  meetingSummaryMdApi,
  reExtractApi,
  ReExtractTypeEnum,
  updateContentApi,
  UpdateContentDTO,
  UpdateContentTypeEnum,
  updateExtractContentApi,
  updateSubjectApi,
} from '@oa/api/space-cloud-office-platform/aiMeeting'
import aiUrl from '@oa/assets/images-oa/Ai-icon.png'
import articleUrl from '@oa/assets/images-oa/article.png'
import { useMeetingSystemStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { CascaderValue, ElMessage, FormInstance } from 'element-plus'

import {
  Button,
  Cascader,
  Dialog,
  Form,
  FormItem,
  Input,
  LoadingSkeleton,
  Popover,
  Tooltip,
} from '@monorepo/ui'

import MeetingMinutes from './MeetingMinutes.vue'

const MSStore = useMeetingSystemStore()

const visible = ref(false)
const isExtracting = ref(false)
const audioRef = ref<HTMLAudioElement>()
const loadings = ref<{
  [key in ReExtractTypeEnum]: boolean
}>({
  KEYWORDS: false, // 关键词
  SUMMARY: false, // 全文概要
  CHAPTER_OVERVIEWS: false, // 章节速览
  DISCUSSION_POINTS: false, // 发言总结
  IMPORTANT_INSIGHTS: false, // 要点回顾
  ACTION_ITEMS: false, // 待办事项
  MEETING_SUMMARY: false, // 会议纪要
})

/**
 * 会议记录，总结性的
 */
const record = ref<BAiMeetingAudio | null>(null)

// 添加新的变量用于标签页和时间线
const activeTab = ref(0)
const tabs = ref([
  {
    name: '会议概要',
    type: undefined, // 会议概要包含关键词和全文概要，没有单一类型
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
])

/**
 * 根据提取类型获取对应的中文名称
 * @param type 提取类型枚举值
 * @returns 对应的中文名称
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

// 折叠展开状态控制
const activeCollapseNames = ref(['keywords', 'summary'])

/**
 * 计算会议主题显示文本
 * 如果主题为空或以'office-audio'开头，则显示默认提示文本
 */
const displaySubject = computed(() => {
  const subject = record.value?.subject
  if (!subject || subject.startsWith('office-audio')) {
    return '未命名主题，请点击修改'
  }
  return subject
})

const meetingSummaryMd = ref('')
const meetingSummaryMdLoading = ref(false)
/**
 * 获取会议纪要Markdown内容
 * @param isUpdate 是否为更新操作，如果是则显示重提取提示
 */
const getMeetingSummaryMd = async (isUpdate?: boolean) => {
  if (!record.value?.id) {
    meetingSummaryMd.value = ''
    return
  }
  if (isUpdate) {
    ElMessage.info('会议纪要重提取中...')
  }
  meetingSummaryMdLoading.value = true
  try {
    const { status, info } = await meetingSummaryMdApi(record.value.id!)
    if (status) {
      meetingSummaryMd.value = info || ''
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

/**
 * 语音原文内容
 */
const contentList = ref<AudioContent[]>([])

// 是否手动滚动原文
const isManualScroll = ref(false)

// 手动滚动定时器
let manualScrollTimer: number | null = null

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
  contentList.value.forEach((item, contentIndex) => {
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
  rightIndex.value = null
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
    virtualizerInstance.value.scrollToIndex(targetContentIndex, {
      align: 'center',
      behavior: 'smooth',
    })

    // 设置右侧高亮索引
    rightIndex.value = targetContentIndex
  }
}

/**
 * 处理下载原文内容
 * 将原文内容导出为TXT文件
 */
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
  const subject = record.value?.subject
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
    const item = contentList.value[targetContentIndex]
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
  if (allCount.value === 0 || !form.value.replace || !record.value?.id) return

  const params = {
    audioId: record.value.id,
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
 * 处理关键词点击事件
 * @param keyword 点击的关键词
 */
const handleKeywordClick = (keyword: string) => {
  // 设置搜索值
  form.value.search = keyword
  // 显示Popover
  popoverVisible.value = true
}

/**
 * 处理对话框关闭事件
 * 清理所有定时器、重置状态、停止音频播放
 */
const handleClose = () => {
  document.removeEventListener('click', handleGlobalClick)

  // 停止音频播放
  if (audioRef.value) {
    audioRef.value.pause()
    audioRef.value.currentTime = 0
  }

  clearSearch()
  form.value.search = ''
  form.value.replace = ''
  popoverVisible.value = false
  visible.value = false
  activeTab.value = 0
  record.value = null
  contentList.value = []
  leftIndex.value = null
  rightIndex.value = null
  meetingSummaryMd.value = ''
  popoverVisible.value = false
  clearSummaryExtractionTimer()
  clearTranscriptionProgressTimer()
  clearAudioTranscriptionTimer()
  clearManualScrollTimer()

  // 重置折叠展开状态
  activeCollapseNames.value = ['keywords', 'summary']

  eventbus.$emit('refreshAudioList', false)
}

/**
 * 打开关联会议选择对话框
 */
const openMeetingSelect = () => {
  if (record.value?.id) {
    eventbus.$emit('openMeetingSelectDialog', record.value.id)
  }
}

/**
 * 刷新record的meetingData
 */
const refreshRecordMeetingData = async () => {
  if (!record.value?.id) return

  try {
    const { status, info } = await getAiMeetingListApi(1, 10000)
    if (status && info?.records) {
      const updatedRecord = info.records.find(
        (item) => item.id === record.value!.id
      )
      if (updatedRecord) {
        // 更新meetingData
        if (record.value) {
          record.value.meetingData = updatedRecord.meetingData
        }
      }
    }
  } catch (error) {
    console.error('刷新会议数据失败', error)
  }
}

/** 语音转写进度检查定时器 */
let transcriptionProgressTimer: number | null = null
const isShare = ref(false)
/**
 * 打开录音详情对话框
 * @param r 包含录音记录、音频内容列表和是否为分享模式的配置
 */
const openRecordDialog = async (r: {
  row: BAiMeetingAudio
  audioContent: AudioContent[]
  isShare?: boolean // 是否是分享页面使用
}) => {
  document.addEventListener('click', handleGlobalClick)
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
  record.value?.extractResultObj?.DISCUSSION_POINTS?.forEach((item) => {
    item.USER = item.USER?.replace(/S(\d+)/g, '发言人$1') || item.USER
  })
  record.value?.extractResultObj?.IMPORTANT_INSIGHTS?.forEach((item) => {
    item.USER = item.USER?.replace(/S(\d+)/g, '发言人$1') || item.USER
  })

  nextTick(() => {
    virtualizerInstance.value.scrollToIndex(0, {
      align: 'start',
    })
  })

  if (!record.value.aiExtractAt && !isShare.value) {
    // 如果没有转写完成
    clearTranscriptionProgressTimer()
    ElMessage.info('语音转写中...')
    transcriptionProgressTimer = setInterval(checkTranscriptionProgress, 3000)
  }
}

/**
 * 检查语音转写进度
 * 在对话框打开时，如果语音转写未完成，会定时轮询检查转写状态
 * 当转写完成时更新原文内容和摘要内容
 */
const checkTranscriptionProgress = async () => {
  // 获取语音原文内容
  const { status, info } = await getAudioContentApi(record.value!.id!)
  // 获取文案重提取内容
  const { status: status2, info: info2 } = await extractContentApi(
    record.value!.id!
  )
  if (status && status2) {
    ElMessage.info('语音转写中...')
    contentList.value = info.map((item: AudioContent) => {
      const processedSpeaker =
        item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
      return {
        ...item,
        speaker: processedSpeaker,
        tempSpeaker: processedSpeaker,
        isEditing: false,
      }
    })
    if (info2?.SUMMARY) {
      // 转写完成
      ElMessage.success('语音转写完成')
      clearTranscriptionProgressTimer()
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
    contentList.value = info.map((item: AudioContent) => {
      const processedSpeaker =
        item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
      return {
        ...item,
        speaker: processedSpeaker,
        tempSpeaker: processedSpeaker,
        isEditing: false,
      }
    })
  }
}

/**
 * 清除语音转写进度检查定时器
 */
const clearTranscriptionProgressTimer = () => {
  if (transcriptionProgressTimer) {
    clearInterval(transcriptionProgressTimer)
    transcriptionProgressTimer = null
  }
}

/** 摘要提取轮询定时器 */
let summaryExtractionTimer: number | null = null

/**
 * 清除摘要提取定时器
 * 停止所有AI摘要重提取的轮询，重置加载状态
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
 * 支持重提取：关键词、全文概要、章节速览、发言总结、要点回顾、待办事项、会议纪要等
 * @param type 重提取类型，不传则重提取所有AI总结内容
 */
const handleReExtractSummary = async (type?: ReExtractTypeEnum) => {
  currentExtractType.value = type
  // 如果再次点击AI总结，则停止
  if (isExtracting.value && !type) {
    clearSummaryExtractionTimer()
    ElMessage.success(`已停止提取AI总结`)
    return
  }
  // 如果再次点击上一次的提取，则停止
  if (type && loadings.value[type]) {
    clearSummaryExtractionTimer()
    ElMessage.success(`已停止提取${getName(type)}`)
    return
  }

  clearSummaryExtractionTimer()

  const { status } = await reExtractApi(record.value!.id!, type)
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
 * 轮询检查重提取是否完成，完成后更新对应的摘要内容
 */
const checkSummaryExtractionProgress = async () => {
  if (!record.value || !record.value.id) {
    isExtracting.value = false
    return
  }

  try {
    const { status, info } = await extractContentApi(record.value.id)
    if (status) {
      ElMessage.info(`${getName(currentExtractType.value)}重提取中...`)
      // AI总结
      if (!currentExtractType.value) {
        record.value.extractResultObj = info || {}
        meetingSummaryMd.value = info?.meetingSummaryMd || ''
        if (info && info.SUMMARY) {
          clearSummaryExtractionTimer()
          ElMessage.success(`${getName(currentExtractType.value)}重提取完成`)
        }
      } else {
        // 单个刷新
        record.value.extractResultObj = Object.assign(
          {},
          record.value.extractResultObj,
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
 * 语音重转写（右侧原文内容）
 * 重新对音频进行转写，生成新的原文内容列表
 */
/** 音频转写轮询定时器 */
let audioTranscriptionTimer: number | null = null
const extractAudioLoading = ref(false)
const handleReTranscribeAudio = async () => {
  if (!record.value || !record.value.id) {
    return
  }

  // 如果正在提取中，再次点击则停止
  if (extractAudioLoading.value) {
    clearAudioTranscriptionTimer()
    ElMessage.success('已停止语音重提取')
    return
  }

  const { status } = await extractAudioApi(record.value.id)
  if (!status) {
    return
  }
  ElMessage.info('语音重提取中...')
  clearAudioTranscriptionTimer()
  extractAudioLoading.value = true
  audioTranscriptionTimer = setInterval(fn, 3000)

  async function fn() {
    try {
      const { status, info } = await getAudioContentApi(record.value!.id!)
      if (status) {
        ElMessage.info('语音重提取中...')
        if (info && info.length && info[0].id !== contentList.value[0]?.id) {
          ElMessage.success('语音重提取完成')
          clearAudioTranscriptionTimer()
          contentList.value = info.map((item: AudioContent) => {
            const processedSpeaker =
              item.speaker?.replace(/^S(\d+)$/, '发言人$1') || item.speaker
            return {
              ...item,
              speaker: processedSpeaker,
              tempSpeaker: processedSpeaker,
              isEditing: false,
            }
          })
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

const leftIndex = ref<number | null>(null)
const rightIndex = ref<number | null>(null)

/**
 * 全局点击事件处理器
 * 处理对话框外的点击事件，用于关闭Popover和清除高亮
 * @param e 鼠标事件
 */
const handleGlobalClick = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  // 检查点击的元素是否在Popover内部
  const popoverElement = target?.closest('.el-popover, .el-popper')
  // 如果点击的元素不属于Popover内部的元素，那么将popoverVisible设置为false
  if (!popoverElement) {
    popoverVisible.value = false
  }

  leftIndex.value = null
  rightIndex.value = null
}

/**
 * 处理从左侧内容点击跳转到原文对应位置
 * 点击章节速览、要点回顾或待办事项时，跳转到原文对应时间点并播放音频
 * @param event 点击事件
 * @param index 左侧内容项的索引
 * @param item 内容项数据（包含timeIdx和TIME）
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
  isManualScroll.value = false

  // 在contentList中找到最接近tidx的item
  let targetRightIndex: number | null = null
  for (let i = 0; i < contentList.value.length; i++) {
    if (contentList.value[i].timeIdx === timeIdx) {
      targetRightIndex = i
      break
    } else if (contentList.value[i].timeIdx > timeIdx) {
      if (i === 0) {
        targetRightIndex = i
      } else {
        const prevTidx = contentList.value[i - 1].timeIdx
        const lastTidx = contentList.value[i].timeIdx
        // 判断tidx最接近prevTidx还是lastTidx
        if (timeIdx - prevTidx < lastTidx - timeIdx) {
          targetRightIndex = i - 1
        } else {
          targetRightIndex = i + 1
        }
      }
      break
    }

    if (i === contentList.value.length - 1 && targetRightIndex == null) {
      targetRightIndex = i
    }
  }

  // 如果点击的片段是当前正在播放的片段，则不重复跳转
  if (targetRightIndex !== null && targetRightIndex === rightIndex.value) {
    // 阻止全局点击事件
    event?.stopPropagation()
    return
  }

  leftIndex.value = index
  rightIndex.value = targetRightIndex

  if (time && targetRightIndex !== null) {
    setAudioTime(time, targetRightIndex)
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
    }
  }
}

/**
 * 处理摘要内容编辑失去焦点事件
 * 当用户编辑AI摘要内容后失去焦点时，保存更新到服务器
 * @param e 事件对象
 * @param item 摘要数据对象
 * @param key 要更新的字段名
 */
const handleSummaryBlur = async (
  e: Event,
  item: ExtractChapterOverviewDTO,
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
  const _extractResultObj = cloneDeep(record.value?.extractResultObj)
  try {
    item[key] = newContent
    const { status } = await updateExtractContentApi({
      ...record.value!.extractResultObj!,
      dataId: record.value!.id!,
    })
    if (status) {
      ElMessage.success('更新成功')
    } else {
      record.value!.extractResultObj = _extractResultObj
    }
  } catch {
    record.value!.extractResultObj = _extractResultObj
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

/**
 * 处理发言人选择器值改变事件
 * @param e 选中的值数组
 * @param item 音频内容项
 */
const handleCascaderChange = (e: CascaderValue[], item: AudioContent) => {
  item.speaker = (e[e.length - 1] as string) || ''
  item.isEditing = true
}

/**
 * 修改发言总结中的发言人
 * @param e 选中的值数组
 * @param item 发言总结数据项
 */
const changeUser = async (
  e: CascaderValue[],
  item: ExtractDiscussionPointDTO
) => {
  const oldUSER = item.USER
  item.USER = (e[e.length - 1] as string) || ''
  try {
    const { status } = await updateExtractContentApi({
      ...record.value!.extractResultObj!,
      dataId: record.value!.id!,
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
 * @param e 选中的值数组
 * @param item 要点回顾数据项
 * @param i 发言人索引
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
      ...record.value!.extractResultObj!,
      dataId: record.value!.id!,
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
  const newSubject = target.textContent?.trim() || ''

  // 验证长度
  if (newSubject.length > 100) {
    ElMessage.error('会议主题长度不能超过100字')
    // 恢复原来的主题
    target.textContent = displaySubject.value
    return
  }

  // 如果输入为空或"未命名主题，请点击修改"，则不更新
  if (!newSubject || newSubject === '未命名主题，请点击修改') {
    target.textContent = displaySubject.value
    return
  }

  // 如果主题没有变化，不调用接口
  const originalSubject = record.value?.subject || ''
  if (newSubject === originalSubject) {
    target.textContent = displaySubject.value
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

/**
 * 处理会议主题获得焦点事件
 * 如果当前主题为空或默认值，清空输入框以便用户输入
 * @param e 焦点事件
 */
const handleSubjectFocus = (e: FocusEvent) => {
  const target = e.target as HTMLElement
  // 如果当前显示的是"未命名主题，请点击修改"，聚焦时清空内容让用户输入新主题
  if (
    !record.value?.subject ||
    record.value.subject.startsWith('office-audio')
  ) {
    target.textContent = ''
  }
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

/**
 * 处理音频点击/拖拽事件
 * 当用户点击或拖拽音频进度条时，更新当前播放位置对应的高亮
 * @param event 音频事件
 */
const handleAudioClick = (event: Event) => {
  clearManualScrollTimer()
  isManualScroll.value = false
  handleTimeUpdate(event)
}

/**
 * 设置音频播放时间
 * 根据时间字符串跳转到对应的音频位置，如果点击的是当前正在播放的片段则不跳转
 * @param time 时间字符串，格式：HH:MM:SS
 * @param contentIndex 可选，内容项索引，用于判断是否当前播放片段
 */
const setAudioTime = (time: string, contentIndex?: number) => {
  if (!audioRef.value) return

  // 如果点击的片段是当前正在播放的片段，则不重复跳转
  if (contentIndex !== undefined) {
    // 方法1: 检查索引是否匹配
    if (contentIndex === rightIndex.value) {
      return
    }

    // 方法2: 检查当前播放时间是否已经在要跳转的片段时间范围内
    const currentPlayTime = Math.floor(audioRef.value.currentTime)
    const seconds = currentPlayTime % 60
    const minutes = Math.floor(currentPlayTime / 60) % 60
    const hours = Math.floor(currentPlayTime / 3600)
    const currentTimeIdx = hours * 10000 + minutes * 100 + seconds

    const targetItem = contentList.value[contentIndex]
    if (targetItem) {
      // 计算要跳转的时间对应的 timeIdx
      const targetTimeIdx = targetItem.timeIdx

      // 检查当前播放时间是否已经在目标片段时间范围内
      // 一个片段的时间范围是：从该片段的 timeIdx 开始，到下一个片段的 timeIdx 结束
      if (contentIndex < contentList.value.length - 1) {
        const nextItemTimeIdx = contentList.value[contentIndex + 1].timeIdx
        // 如果当前播放时间已经在目标片段的时间范围内，则不跳转
        if (
          currentTimeIdx >= targetTimeIdx &&
          currentTimeIdx < nextItemTimeIdx
        ) {
          return
        }
      } else {
        // 最后一个片段，只要当前时间 >= 该片段的 timeIdx，就不跳转
        if (currentTimeIdx >= targetTimeIdx) {
          return
        }
      }
    }
  }

  audioRef.value.currentTime = timeStrToSeconds(time)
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
 */
const handShare = async () => {
  if (!record.value?.id) return
  const res = await generateShareParamsApi(record.value.id)
  // 拼接分享链接
  const shareUrl = `${window.location.origin}/sf-oa/#/meetingSystem/aiMeetingDetail?shareKey=${encodeURIComponent(
    (res.info as string) || ''
  )}`
  // 复制到剪贴板
  navigator.clipboard.writeText(shareUrl)
  ElMessage.success('分享链接已复制到剪贴板')
}

onMounted(() => {
  eventbus.$on('openRecordDialog', openRecordDialog)
  eventbus.$on('refreshAudioList', refreshRecordMeetingData)
  // document.addEventListener('click', handleGlobalClick)
})
onBeforeUnmount(() => {
  eventbus.$off('openRecordDialog')
  eventbus.$off('refreshAudioList')
  // document.removeEventListener('click', handleGlobalClick)
  clearSummaryExtractionTimer()
  clearTranscriptionProgressTimer()
  clearAudioTranscriptionTimer()
  clearManualScrollTimer()
})
</script>
<style lang="scss" scoped>
:deep(.el-dialog) {
  display: flex;
  flex-direction: column;
}

:deep(.el-dialog__header) {
  flex-shrink: 0;
}

:deep(.el-dialog__body) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

:deep(.el-dialog__footer) {
  padding-top: 0;
  flex-shrink: 0;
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
  flex: 1;
  min-height: 0;
  overflow: hidden;
  width: 100%;
  background-color: var(--bg-page);
  padding: 8px 24px;
  box-sizing: border-box;
  color: var(--text-primary);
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

.record-subject-header {
  font-size: 20px;
  font-weight: bold;
  outline: none;
  border: 1px solid transparent;
  border-radius: 4px;
  min-height: 28px;
  margin-left: 32px;
  width: 40vw;
  &:focus {
    border: 1px solid var(--primary-color);
  }
}

.record-main {
  flex: 1;
  margin: 0 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  background-color: var(--bg-page);
  padding: 0 16px;
}
.record-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border-dark);
  padding: 0 16px;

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
:deep(.record-summary-cascader) {
  .el-input {
    width: 58px;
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

.navigation-tabs {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0;
  border-bottom: 1px solid var(--border-light);
  margin-bottom: 0px;
}

.navigation-tabs-left {
  display: flex;
  gap: 0;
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
}

.meeting-summary-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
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
  padding: 1px 2px;
}

:deep(.search-current) {
  background-color: var(--primary-color) !important;
  color: white !important;
  border-radius: 2px;
  padding: 1px 2px;
}

/* 音频播放器自定义样式 */
:deep(audio) {
  outline: none;
  height: 32px;

  &::-webkit-media-controls-panel {
    background-color: transparent;
  }

  &::-webkit-media-controls-play-button,
  &::-webkit-media-controls-pause-button {
    background-color: var(--primary-color);
    border-radius: 50%;
  }

  &::-webkit-media-controls-timeline {
    background-color: var(--border-light);
    border-radius: 2px;
    margin: 0 8px;
  }

  &::-webkit-media-controls-current-time-display,
  &::-webkit-media-controls-time-remaining-display {
    color: var(--text-primary);
    font-size: 12px;
  }

  &::-webkit-media-controls-volume-slider {
    background-color: var(--border-light);
    border-radius: 2px;
  }
}

/* AI内容折叠面板样式 */
:deep(.ai-content-collapse) {
  .el-collapse-item__header {
    border: none;
    background-color: transparent;
    padding: 8px 0;
    height: auto;
    line-height: 1;
  }

  .el-collapse-item__arrow {
    margin-right: 8px;
  }

  .el-collapse-item__content {
    padding-bottom: 16px;
    border: none;
  }

  .el-collapse-item {
    border: none;
  }

  .el-collapse-item:last-child {
    margin-bottom: 0;
  }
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
:deep(.el-collapse) {
  border: none;
  .el-collapse-item__arrow {
    color: var(--primary-color);
  }
}
:deep(.el-collapse-item__wrap) {
  border: none;
  background-color: transparent;
}
:deep(.el-collapse-item__content) {
  padding: 0 !important;
}
</style>

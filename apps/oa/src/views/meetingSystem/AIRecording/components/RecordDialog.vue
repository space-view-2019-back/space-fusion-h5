<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      :close-on-click-modal="false"
      :title="record?.fileName"
      @close="handleClose"
    >
      <div class="record-details-container" v-if="record?.extractResultObj">
        <!-- 左侧 -->
        <div class="record-main">
          <div class="flex items-center">
            <img :src="aiUrl" alt="ai" class="h-[20px] w-[20px]" />
            <div class="title-gradient mr-auto text-xl font-bold">智能速览</div>
            <Button
              type="primary"
              :icon="Refresh"
              @click="handleExtract"
              plain
              :loading="isExtracting"
            >
              文案重提取
            </Button>
          </div>
          <div>
            <div class="section-title">关键词</div>
            <div class="keywords-content">
              <span
                class="keyword-tag"
                v-for="(keyword, index) in record.extractResultObj.KEYWORDS"
                :key="index"
              >
                {{ keyword }}
              </span>
            </div>
          </div>

          <div class="summary-section">
            <div class="section-title mb-[8px]">全文概要</div>
            <div class="summary-content">
              {{ record.extractResultObj.SUMMARY }}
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
              <div
                class="timeline-item"
                v-for="(point, index) in record.extractResultObj
                  .CHAPTER_OVERVIEWS"
                :key="index"
              >
                <div class="time-marker">{{ point.TIME }}</div>
                <div
                  class="timeline-content"
                  :class="{
                    active:
                      activeSectionContentId === point.tidx &&
                      activeSectionContentIndex === index,
                  }"
                  @click.stop="
                    (event) => handleScrollTo(event, index, point.tidx)
                  "
                >
                  <div class="timeline-title">{{ point.TOPIC }}</div>
                  <div class="timeline-description">
                    {{ point.CONTENT }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="tab-content" v-else-if="activeTab === 1">
            <!-- 发言总结内容 -->
            <div class="discussion-section">
              <div
                v-for="(point, index) in record.extractResultObj
                  .DISCUSSION_POINTS"
                :key="index"
                class="discussion-item"
              >
                <div class="flex items-center gap-4">
                  <div class="discussion-user">{{ point.USER }}</div>
                  <div class="discussion-content">{{ point.CONTENT }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="tab-content" v-else-if="activeTab === 2">
            <!-- 要点回顾内容 -->
            <div
              class="insights-section"
              v-if="
                record.extractResultObj.IMPORTANT_INSIGHTS &&
                record.extractResultObj.IMPORTANT_INSIGHTS.length
              "
            >
              <div
                v-for="(insight, index) in record.extractResultObj
                  .IMPORTANT_INSIGHTS"
                :key="index"
                class="insight-item"
                :class="{
                  active:
                    activeSectionContentId === insight.tidx &&
                    activeSectionContentIndex === index,
                }"
                @click.stop="
                  (event) => handleScrollTo(event, index, insight.tidx)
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
                record.extractResultObj.ACTION_ITEMS &&
                record.extractResultObj.ACTION_ITEMS.length
              "
            >
              <div
                v-for="(action, index) in record.extractResultObj.ACTION_ITEMS"
                :key="index"
                class="action-item"
                :class="{
                  active:
                    activeSectionContentId === action.tidx &&
                    activeSectionContentIndex === index,
                }"
                @click.stop="
                  (event) => handleScrollTo(event, index, action.tidx)
                "
              >
                {{ action.ITEM }}
              </div>
            </div>
          </div>
        </div>
        <!-- 语音原文 -->
        <div class="record-content">
          <div class="flex h-[24px] items-center gap-3">
            <img :src="articleUrl" class="h-[20px] w-[20px]" />
            <div class="text-xl font-bold">原文</div>
          </div>
          <div class="section-content">
            <div
              v-for="(item, index) in contentList"
              :key="index"
              :class="'tidx_' + item.tidx"
            >
              <div class="flex h-12 items-center gap-2">
                <span>{{ item.name }}</span>
                <span>{{ item.time }}</span>
              </div>
              <div
                class="rounded-lg px-[12px] py-[16px]"
                :class="{
                  'bg-(--primary-color) text-(--text-white)':
                    activeSectionContentId == item.tidx,
                  'bg-(--fill-base)': activeSectionContentId != item.tidx,
                }"
              >
                {{ item.content }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end">
          <Button type="primary" @click="visible = false">关闭</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { AudioPlayer } from '@monorepo/ui'
import { Button, Dialog } from '@monorepo/ui'

import {
  AudioContent,
  BAiMeetingAudio,
  extractContentApi,
  reExtractApi,
} from '@/api/oa-official-manage/aiMeeting'
import aiUrl from '@/assets/images-oa/Ai-icon.png'
import articleUrl from '@/assets/images-oa/article.png'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'

const app = useAppStore()

const visible = ref(false)
const isExtracting = ref(false)

const record = ref<BAiMeetingAudio | null>(null)
const url = ref('http://music.163.com/song/media/outer/url?id=317151.mp3')

// 添加新的变量用于标签页和时间线
const activeTab = ref(0)
const tabs = ref([
  { name: '章节速览' },
  { name: '发言总结' },
  { name: '要点回顾' },
  { name: '待办事项' },
])

const contentList = ref<AudioContent[]>([])

const handleClose = () => {
  visible.value = false
  activeTab.value = 0
  activeSectionContentId.value = null
  activeSectionContentIndex.value = null
  clearExtractTimer()
}

const openRecordDialog = async (r: {
  row: BAiMeetingAudio
  audioContent: AudioContent[]
}) => {
  visible.value = true
  record.value = r.row
  contentList.value = r.audioContent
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

const activeSectionContentId = ref<number | null>(null)
const activeSectionContentIndex = ref<number | null>(null)

// 全局点击事件处理器，用于清除activeSectionContentId
const handleGlobalClick = () => {
  activeSectionContentId.value = null
}

const handleScrollTo = (event: Event, index: number, tidx?: number) => {
  if (tidx === void 0 || tidx === null) {
    return
  }
  activeSectionContentIndex.value = index
  // 在contentList中找到最接近tidx的item
  for (let i = 0; i < contentList.value.length; i++) {
    if (contentList.value[i].tidx === tidx) {
      activeSectionContentId.value = contentList.value[i].tidx
      break
    } else if (contentList.value[i].tidx > tidx) {
      if (i === 0) {
        activeSectionContentId.value = contentList.value[i].tidx
      } else {
        const prevTidx = contentList.value[i - 1].tidx
        const lastTidx = contentList.value[i].tidx
        // 判断tidx最接近prevTidx还是lastTidx
        if (tidx - prevTidx < lastTidx - tidx) {
          activeSectionContentId.value = prevTidx
        } else {
          activeSectionContentId.value = lastTidx
        }
      }
      break
    }

    if (i === contentList.value.length - 1 && !activeSectionContentId.value) {
      activeSectionContentId.value = contentList.value[i].tidx
    }
  }

  // 阻止全局点击事件
  event?.stopPropagation()

  if (activeSectionContentId.value) {
    // 滚动到activeSectionContentId.value对应的item
    const item = document.querySelector(`.tidx_${activeSectionContentId.value}`)
    if (item) {
      item.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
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
})
</script>
<style lang="scss" scoped>
.record-details-container {
  display: flex;
  gap: 24px;
  height: calc(100vh - 128px);
  overflow: hidden;
  width: 100%;
  background-color: var(--bg-page);
  padding: 20px;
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
    overflow-y: auto;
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

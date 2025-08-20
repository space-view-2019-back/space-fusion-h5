<template>
  <div>
    <Form
      :model="form"
      :rules="rules"
      label-width="auto"
      label-position="left"
      :class="{ 'full-width': isMobile }"
      v-if="showFrom"
    >
      <FormItem
        label="发起人部门"
        prop="department"
        show-type="dialog"
        :class="{ 'full-width': isMobile }"
      >
        <Input v-model="form.department" disabled />
      </FormItem>
    </Form>

    <div class="approval-title font-bold">审批流程</div>

    <div class="timeline-container">
      <TimeLine class="timeline-padding">
        <TimerLineItem
          v-for="(item, index) in _templateList"
          :key="index"
          :activity="item"
          :color="getColor(item.nodeStatus)"
        >
          <!-- 单人审批 -->
          <div v-if="item.handleInfos.length == 1" class="single-approval">
            <div
              class="single-approval-content"
              :class="{ 'align-items-normal': item.handleInfos[0].description }"
            >
              <Avatar
                :src="item.handleInfos[0].key || item.handleInfos[0].avatar"
                :label="
                  item.handleInfos[0].nickname || item.handleInfos[0].label
                "
              />

              <div class="single-approval-info">
                <div class="single-approval-name">
                  {{
                    item.handleInfos[0].nickname || item.handleInfos[0].label
                  }}
                  <span class="handleTime">
                    {{ item.handleInfos[0].handleTime }}
                  </span>
                </div>
                <div class="single-approval-node">
                  {{ item.nodeName }}
                </div>
                <div
                  class="single-approval-status"
                  v-if="
                    item.handleInfos[0].nodeStatus === ProcessStatus.COMPLETED
                  "
                >
                  <span class="status-agreed">已同意</span>
                  <span
                    v-if="item.handleInfos[0].description"
                    v-html="item.handleInfos[0].description"
                  ></span>
                </div>
                <div
                  class="single-approval-status"
                  v-if="
                    item.handleInfos[0].nodeStatus === ProcessStatus.REJECTED
                  "
                >
                  <span class="status-rejected">已拒绝</span>
                  <span v-if="item.handleInfos[0].description">
                    ({{ item.handleInfos[0].description }})
                  </span>
                </div>
                <div
                  v-if="
                    item.handleInfos[0].nodeStatus === ProcessStatus.IN_PROGRESS
                  "
                >
                  <span class="status-processing">处理中</span>
                  <Button
                    @click="handleDing(item)"
                    type="primary"
                    :link="true"
                    class="dd-send"
                    v-if="
                      processInfo.processStatus != ProcessStatus.REVOKED &&
                      item.handleInfos[0].id != user.userInfo?.userId
                    "
                  >
                    <svg-icon icon-class="DD" size="12px" color="#409eff" />
                    <span class="dd-text">催一催</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <!-- 多人审批 -->
          <div v-else-if="item.handleInfos.length > 1" class="multi-approval">
            <!-- 表头 -->
            <div>
              <div class="multi-approval-header">
                <div
                  class="multi-avatar-container"
                  v-if="item.handleInfos.length < 5"
                >
                  <div v-for="user in item.handleInfos" :key="user.id">
                    <Avatar
                      :src="user.key || user.avatar"
                      :label="user.nickname || user.label"
                      :size="15"
                    />
                  </div>
                </div>

                <div class="multi-avatar-container" v-else>
                  <div>
                    <Avatar
                      :src="
                        item.handleInfos[0].key || item.handleInfos[0].avatar
                      "
                      :label="
                        item.handleInfos[0].nickname ||
                        item.handleInfos[0].label
                      "
                      :size="15"
                    />
                  </div>
                  <div>
                    <Avatar
                      :src="
                        item.handleInfos[1].key || item.handleInfos[1].avatar
                      "
                      :label="
                        item.handleInfos[1].nickname ||
                        item.handleInfos[1].label
                      "
                      :size="15"
                    />
                  </div>
                  <div>
                    <Avatar
                      :src="
                        item.handleInfos[2].key || item.handleInfos[2].avatar
                      "
                      :label="
                        item.handleInfos[2].nickname ||
                        item.handleInfos[2].label
                      "
                      :size="15"
                    />
                  </div>
                  <div class="more-indicator">...</div>
                </div>

                <div>
                  <div class="multi-approval-title">
                    {{ item.handleInfos.length }}位参与人
                  </div>
                  <div class="multi-approval-node">
                    {{ item.nodeName }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 表体 -->
            <div class="multi-approval-body">
              <div
                v-for="user in item.handleInfos"
                :key="user.id"
                class="multi-user-item"
              >
                <div class="multi-user-content">
                  <div class="multi-user-avatar">
                    <Avatar
                      :src="user.key || user.avatar"
                      :label="user.nickname || user.label"
                    />
                  </div>
                  <div class="multi-user-info">
                    <div class="multi-user-name">
                      {{ user.nickname || user.label }}

                      <span class="handleTime" v-if="user.handleTime">
                        {{ user.handleTime }}
                      </span>
                    </div>
                    <div class="multi-user-node">
                      {{ user.nodeName }}
                    </div>
                    <div
                      class="multi-user-status"
                      v-if="
                        (user.nodeStatus === ProcessStatus.COMPLETED &&
                          item.nodeStatus != ProcessStatus.COMPLETED) ||
                        user.nodeStatus == ProcessStatus.COMPLETED
                      "
                    >
                      <span class="status-agreed">已同意</span>
                      <span v-if="user.description">
                        ({{ user.description }})
                      </span>
                    </div>
                    <div
                      class="multi-user-status"
                      v-if="
                        (user.nodeStatus === ProcessStatus.REJECTED &&
                          item.nodeStatus != ProcessStatus.COMPLETED) ||
                        user.nodeStatus == ProcessStatus.REJECTED
                      "
                    >
                      <span class="status-rejected">已拒绝</span>
                      <span v-if="user.description">
                        ({{ user.description }})
                      </span>
                    </div>
                    <div
                      v-if="
                        user.nodeStatus === ProcessStatus.IN_PROGRESS &&
                        item.nodeStatus != ProcessStatus.COMPLETED &&
                        item.nodeStatus != ProcessStatus.REJECTED
                      "
                    >
                      <div class="processing-indicator"></div>
                      <div class="dd-button-container">
                        <Button
                          @click="handleDing(user)"
                          type="primary"
                          :link="true"
                          class="dd-send"
                          v-if="
                            processInfo.processStatus !=
                              ProcessStatus.REVOKED &&
                            user.id != user.userInfo?.userId &&
                            item.nodeStatus != ProcessStatus.COMPLETED
                          "
                        >
                          <svg-icon
                            icon-class="DD"
                            size="12px"
                            color="#409eff"
                          />
                          <span class="dd-text">催一催</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 空审批 -->
          <div v-else-if="!item.handleInfos.length" class="empty-approval">
            <div class="empty-approval-content">
              <div class="empty-avatar"></div>
              <div class="empty-approval-info">
                <div class="empty-approval-name">- -</div>
                <div class="empty-approval-node">
                  {{ item.nodeName }}
                </div>
              </div>
            </div>
          </div>
        </TimerLineItem>
      </TimeLine>
    </div>

    <!-- <div class="mb-[10px]">
        <Checkbox v-model="notice" @change="handleChangeNotice">
          通过聊天发送给当前审批人: XXX
        </Checkbox>
      </div> -->

    <div class="button-container" v-if="showBtn">
      <Button type="default" size="small" @click="handleCancel">取消</Button>
      <Button type="primary" size="small" @click="handleConfirm">确认</Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

import {
  ProcessNodeColorMap,
  ProcessStatus,
} from '../../../../apps/oa/src/views/documentManage/enum/index'
import Button from '../Button/index.vue'
import FormItem from '../Form/FormItem.vue'
import Form from '../Form/index.vue'
import Input from '../Input/index.vue'
import TimeLine from '../TimeLine/index.vue'
import TimerLineItem from '../TimeLine/TimerLineItem.vue'
import Avatar from './Avatar.vue'

const props = withDefaults(
  defineProps<{
    processInfo?: any // 审批详情对象
    templateList: any[] // 审批详情 - 流程节点
    visible: boolean
    hideType?: number | undefined | string | boolean
    isMobile: boolean
    user: any
    showFrom?: boolean
    showBtn?: boolean
  }>(),
  {
    templateList: () => [],
    processInfo: () => ({}),
    visible: false,
    hideType: 0,
    isMobile: false,
    showFrom: true,
    user: () => ({
      userInfo: {},
    }),
    showBtn: true,
  }
)

const _templateList = computed(() => {
  if (props.hideType) {
    return props.templateList.filter(
      (item) => item.handleInfos.length && item.nodeType != props.hideType
    )
  }

  return props.templateList.filter((item) => item.handleInfos.length)
})

const emit = defineEmits(['cancel', 'confirm', 'ding'])

const form = ref({
  department: '',
})

watch(
  () => props.visible,
  () => {
    if (props.templateList.length) {
      form.value.department = props.user.userInfo?.department || ''
    }
  },
  {
    immediate: true,
  }
)

const rules = ref({
  department: [{ required: true, message: '请选择部门' }],
})

const handleCancel = () => {
  emit('cancel')
}

const handleDing = (item: any) => {
  emit('ding', item)
}

const handleConfirm = () => {
  emit('confirm')
}

const getColor = (nodeStatus: number) => {
  return ProcessNodeColorMap[nodeStatus as keyof typeof ProcessNodeColorMap]
}
</script>

<style lang="scss" scoped>
:deep(.el-timeline-item__wrapper) {
  .el-timeline-item__content {
    // height: 48px;
  }
}

.full-width {
  width: 100% !important;
}

.approval-title {
  margin-top: 20px;
  margin-bottom: 10px;
}

.timeline-container {
  max-height: 300px;
  overflow-y: auto;
  padding: 10px;
}

.timeline-padding {
  padding: 10px;
}

/* 单人审批样式 */
.single-approval {
  height: 100%;
}

.single-approval-content {
  display: flex;
  height: 100%;
  align-items: center;
}

.single-approval-info {
  margin-left: 10px;
  flex: 1;
}

.single-approval-name {
  color: var(--text-regular);
}

.single-approval-node {
  font-size: 12px;
  color: #6b7280;
}

.single-approval-status {
  font-size: 12px;
  color: var(--text-placeholder);
}

/* 多人审批样式 */
.multi-approval {
  height: 100%;
}

.multi-approval-header {
  display: flex;
  align-items: center;
}

.multi-avatar-container {
  margin-right: 10px;
  display: flex;
  height: 40px;
  width: 40px;
  flex-wrap: wrap;
  justify-content: space-between;
  border-radius: 4px;
  padding: 2px;
}

.more-indicator {
  display: flex;
  height: 10px;
  width: 15px;
  align-items: center;
  justify-content: center;
}

.multi-approval-title {
  color: var(--text-regular);
}

.multi-approval-node {
  font-size: 12px;
  color: #6b7280;
}

.multi-approval-body {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding-left: 50px;
}

.multi-user-item {
  margin-bottom: 20px;
}

.multi-user-content {
  position: relative;
  height: 100%;
  align-items: center;
  text-align: center;
}

.multi-user-avatar {
  position: relative;
}

.multi-user-info {
  flex: 1;
}

.multi-user-name {
  text-align: center;
  color: var(--text-regular);
}

.multi-user-node {
  font-size: 12px;
  color: #6b7280;
}

.multi-user-status {
  font-size: 12px;
  color: var(--text-placeholder);
}

.processing-indicator {
  position: absolute;
  top: -5px;
  right: 0;
  z-index: 1;
  height: 10px;
  width: 10px;
  border-radius: 50%;
  background-color: #e6a23c;
}

.dd-button-container {
  display: flex;
  justify-content: center;
}

/* 空审批样式 */
.empty-approval {
  height: 100%;
}

.empty-approval-content {
  display: flex;
  height: 100%;
  align-items: center;
}

.empty-avatar {
  height: 40px;
  width: 40px;
  border-radius: 4px;
  background-color: #e5e7eb;
}

.empty-approval-info {
  margin-left: 10px;
  flex: 1;
}

.empty-approval-name {
  color: var(--text-regular);
}

.empty-approval-node {
  font-size: 12px;
  color: #6b7280;
}

/* 状态样式 */
.status-agreed {
  color: #67c23a;
  margin-right: 5px;
}

.status-rejected {
  color: #f56c6c;
}

.status-processing {
  color: #e6a23c;
}

/* 按钮样式 */
.button-container {
  display: flex;
  justify-content: flex-end;
}

.dd-send {
  margin-top: 0;
  margin-left: 10px;
  padding: 0 !important;
}

.dd-text {
  font-size: 12px;
}

.handleTime {
  margin-left: 5px;
  color: var(--text-placeholder);
}

.dd-send {
  &:hover {
    :deep(use) {
      fill: #2a598a;
    }
  }
}
.description {
  margin-left: 5px;
}
.align-items-normal {
  align-items: normal !important;
}
</style>

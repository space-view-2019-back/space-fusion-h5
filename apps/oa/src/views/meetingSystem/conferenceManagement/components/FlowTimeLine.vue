<template>
  <div>
    <div class="p-[10px]">
      <div class="mb-[10px] text-(--text-14)">流程</div>
      <TimeLine class="p-[10px]">
        <TimerLineItem
          v-for="(item, index) in templateList"
          :key="index"
          :activity="item"
          :color="getColor(item.nodeStatus)"
        >
          <!-- 单人审批 -->
          <div v-if="item.handleInfos.length == 1" class="h-full">
            <div class="flex h-full items-center">
              <Avatar
                :src="item.handleInfos[0].key || item.handleInfos[0].avatar"
                :lable="
                  item.handleInfos[0].nickname || item.handleInfos[0].label
                "
              />

              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">
                  {{
                    item.handleInfos[0].nickname || item.handleInfos[0].label
                  }}
                  <span class="handleTime ml-[5px] text-(--text-placeholder)">
                    {{ item.handleInfos[0].handleTime }}
                  </span>
                </div>
                <div class="text-[12px] text-gray-500">
                  {{ item.nodeName }}
                </div>
                <div
                  class="text-[12px] text-(--text-placeholder)"
                  v-if="
                    item.handleInfos[0].nodeStatus === ProcessStatus.COMPLETED
                  "
                >
                  <span class="text-[#67c23a]">已同意</span>
                  <span v-if="item.handleInfos[0].description">
                    ({{ item.handleInfos[0].description }})
                  </span>
                </div>
                <div
                  class="text-[12px] text-(--text-placeholder)"
                  v-if="
                    item.handleInfos[0].nodeStatus === ProcessStatus.REJECTED
                  "
                >
                  <span class="text-[#f56c6c]">已拒绝</span>
                  <span v-if="item.handleInfos[0].description">
                    ({{ item.handleInfos[0].description }})
                  </span>
                </div>
                <div
                  v-if="
                    item.handleInfos[0].nodeStatus === ProcessStatus.IN_PROGRESS
                  "
                >
                  <span class="text-[#e6a23c]">处理中</span>
                  <Button
                    @click="handleDing(item)"
                    type="primary"
                    :link="true"
                    class="dd-send mt-0 ml-[10px] !p-[0]"
                    v-if="
                      processInfo.processStatus != ProcessStatus.REVOKED &&
                      item.handleInfos[0].id != User.userInfo?.userId
                    "
                  >
                    <svg-icon icon-class="DD" size="12px" color="#409eff" />
                    <span class="text-[12px]">催一催</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <!-- 多人审批 -->
          <div v-else-if="item.handleInfos.length > 1" class="h-full">
            <!-- 表头 -->
            <div>
              <div class="flex items-center">
                <div
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                  v-if="item.handleInfos.length < 5"
                >
                  <div v-for="user in item.handleInfos" :key="user.id">
                    <Avatar
                      :src="user.key || user.avatar"
                      :lable="user.nickname || user.label"
                      :size="15"
                    />
                  </div>
                </div>

                <div
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                  v-else
                >
                  <div>
                    <Avatar
                      :src="
                        item.handleInfos[0].key || item.handleInfos[0].avatar
                      "
                      :lable="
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
                      :lable="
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
                      :lable="
                        item.handleInfos[2].nickname ||
                        item.handleInfos[2].label
                      "
                      :size="15"
                    />
                  </div>
                  <div
                    class="flex h-[10px] w-[15px] items-center justify-center"
                  >
                    ...
                  </div>
                </div>

                <div>
                  <div class="text-(--text-regular)">
                    {{ item.handleInfos.length }}位参与人
                  </div>
                  <div class="text-[12px] text-gray-500">
                    {{ item.nodeName }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 表体 -->
            <div class="mt-[20px] flex flex-wrap gap-4 pl-[50px]">
              <div
                v-for="user in item.handleInfos"
                :key="user.id"
                class="mb-[20px]"
              >
                <div class="relative h-full items-center text-center">
                  <div class="relative">
                    <Avatar
                      :src="user.key || user.avatar"
                      :lable="user.nickname || user.label"
                    />
                  </div>
                  <div class="flex-1">
                    <div class="text-center text-(--text-regular)">
                      {{ user.nickname || user.label }}

                      <span
                        class="handleTime ml-[5px] text-(--text-placeholder)"
                        v-if="user.handleTime"
                      >
                        {{ user.handleTime }}
                      </span>
                    </div>
                    <div class="text-[12px] text-gray-500">
                      {{ user.nodeName }}
                    </div>
                    <div
                      class="text-[12px] text-(--text-placeholder)"
                      v-if="
                        (user.nodeStatus === ProcessStatus.COMPLETED &&
                          item.nodeStatus != ProcessStatus.COMPLETED) ||
                        user.nodeStatus == ProcessStatus.COMPLETED
                      "
                    >
                      <span class="text-[#67c23a]">已同意</span>
                      <span v-if="user.description">
                        ({{ user.description }})
                      </span>
                    </div>
                    <div
                      class="text-[12px] text-(--text-placeholder)"
                      v-if="
                        (user.nodeStatus === ProcessStatus.REJECTED &&
                          item.nodeStatus != ProcessStatus.COMPLETED) ||
                        user.nodeStatus == ProcessStatus.REJECTED
                      "
                    >
                      <span class="text-[#f56c6c]">已拒绝</span>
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
                      <div
                        class="absolute top-[-5px] right-0 z-[1] h-[10px] w-[10px] rounded-[50%] bg-[#e6a23c]"
                      ></div>
                      <div class="flex justify-center">
                        <Button
                          @click="handleDing(user)"
                          type="primary"
                          :link="true"
                          class="dd-send mt-0 !p-[0]"
                          v-if="
                            processInfo.processStatus !=
                              ProcessStatus.REVOKED &&
                            user.id != User.userInfo?.userId &&
                            item.nodeStatus != ProcessStatus.COMPLETED
                          "
                        >
                          <svg-icon
                            icon-class="DD"
                            size="12px"
                            color="#409eff"
                          />
                          <span class="text-[12px]">催一催</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 空审批 -->
          <div v-else-if="!item.handleInfos.length" class="h-full">
            <div class="flex h-full items-center">
              <div class="h-[40px] w-[40px] rounded-[4px] bg-gray-200"></div>
              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">- -</div>
                <div class="text-[12px] text-gray-500">
                  {{ item.nodeName }}
                </div>
              </div>
            </div>
          </div>
        </TimerLineItem>
      </TimeLine>
    </div>

    <div
      v
      class="mb-[50px]"
      id="examine"
      v-if="processInfo.nodeId && agreeType"
    >
      <div class="form-value mb-[10px] items-center">
        <span class="text-[#f04631]" v-if="agreeType == ProcessStatus.REJECTED">
          拒绝
        </span>
        <span
          class="text-[#3cff00]"
          v-if="agreeType == ProcessStatus.COMPLETED"
        >
          同意
        </span>
        审批意见
      </div>
      <div>
        <Input v-model="form.comment" :rows="2" type="textarea" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, defineEmits, nextTick, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Input, Tag, TimeLine, TimerLineItem } from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import {
  applyNodeApi,
  sendDingApi,
} from '@/api/oa-official-manage/documentManage'
import { useUserStore } from '@/store'
import { ProcessNodeColorMap, ProcessStatus } from '@/views/documentManage/enum'

const User = useUserStore()

const props = withDefaults(
  defineProps<{
    templateList: any[]
    visible: boolean
    processInfo: any
    agreeType?: number | string
  }>(),
  {
    templateList: () => [],
    visible: false,
    processInfo: () => ({}),
  }
)

const emit = defineEmits(['applyNode', 'changeTxt'])

const form = ref({
  comment: '',
})

watch([() => form.value.comment], () => {
  emit('changeTxt', form.value.comment)
})

const getColor = (nodeStatus: number) => {
  return ProcessNodeColorMap[nodeStatus as keyof typeof ProcessNodeColorMap]
}

const handleDing = async (node: any) => {
  let nodeId = ''
  if (node.handleInfos) {
    nodeId = node.handleInfos[0].nodeId
  } else {
    nodeId = node.nodeId
  }
  const res = await sendDingApi(nodeId)
  if (res.status) {
    ElMessage.success('已发送钉钉通知')
  } else {
    ElMessage.error(res.msg)
  }
}
</script>

<style lang="scss" scoped>
.node-item {
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: 48px;
    left: 24px;
    width: 1px;
    height: calc(100% - 48px);
    background-color: var(--border-dark);
  }
  &:last-child::before {
    display: none;
  }
}

:deep(.el-drawer__header) {
  padding: 20px !important;
  border-bottom: 1px solid var(--border-dark);

  .el-drawer__title {
    color: var(--text-primary);
  }
}

:deep(.el-overlay) {
  position: absolute !important;
  background: none !important;

  .el-drawer__header {
    margin-bottom: 0;
  }
}

.dd-send {
  &:hover {
    :deep(use) {
      fill: #285381;
    }
  }
}
</style>

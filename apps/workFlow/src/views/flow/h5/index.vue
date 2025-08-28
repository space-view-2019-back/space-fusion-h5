<template>
  <div class="drawer-content">
    <Form :model="form" label-position="left">
      <FormItem label="类型：">
        <span>{{ getNodeTypeLabel(processInfo.obj.nodeType) }}</span>
      </FormItem>
      <FormItem label="名称：">
        <Input v-model="processInfo.obj.name" readonly>
          <template
            #append
            v-if="processInfo.obj.nodeType !== NodeTypeEnum.MILEPOST"
          >
            <el-icon
              class="star"
              v-if="processInfo.obj.techGroupType === 'star'"
            >
              <StarFilled />
            </el-icon>
            <div
              class="triangle"
              v-else-if="processInfo.obj.techGroupType === 'triangle'"
            ></div>
            <div class="square" v-else></div>
          </template>
        </Input>
      </FormItem>
      <FormItem label="节点专业组：">
        <span>{{ processInfo.obj.techGroup }}</span>
      </FormItem>
      <FormItem
        label=""
        label-width="0"
        class="node-attribute"
        v-if="processInfo.obj.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <div class="node-attribute-content">
          <div class="square-inner flex">
            <div class="item">
              <div>预计最早开始时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    processInfo.obj.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in processInfo.obj.scheduledStartTime?.split(' ')"
                :key="item"
              >
                {{ item }}
              </div>
            </div>
            <div class="item">
              <div class="duty-user">
                <span>责任人：</span>
                <span>
                  {{ user.idNicknameMap[processInfo.obj.applyUserId] }}
                </span>
              </div>
              <div class="approveUser">
                <span>审核人：</span>
                <span>{{ processInfo.obj.handleUser }}</span>
              </div>
            </div>
            <div class="item">
              <div>预计最早结束时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    processInfo.obj.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in processInfo.obj.scheduledEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>预计最晚开始时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    processInfo.obj.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in processInfo.obj.scheduledLastStartTime?.split(
                  ' '
                )"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="estimated-duration item">
              <div>预计工期</div>
              <div>
                {{ getDays(processInfo.obj.workDuration) }}天{{
                  getHours(processInfo.obj.workDuration)
                }}小时
              </div>
            </div>
            <div class="item">
              <div>预计最晚结束时间</div>
              <div
                class="time"
                :class="{
                  'time-no-access':
                    processInfo.obj.accessStatus == AccessStatusEnum.NO_ACCESS,
                }"
                v-for="item in processInfo.obj.scheduledLastEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>实际开始时间</div>
              <div
                class="time"
                v-for="item in processInfo.obj.actualStartTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
            <div class="item">
              <div>实际工期</div>
              <div>{{ actualDuration }}</div>
              <div class="delay-desc">
                {{ processInfo.obj.delayDescription }}
              </div>
            </div>
            <div class="item">
              <div>实际结束时间</div>
              <div
                class="time"
                v-for="item in processInfo.obj.actualEndTime?.split(' ')"
                :key="item"
              >
                {{ item || '-' }}
              </div>
            </div>
          </div>
        </div>
      </FormItem>
      <FormItem
        label="节点状态："
        v-if="processInfo.obj.nodeType !== NodeTypeEnum.MILEPOST"
      >
        <span class="node-status" :class="getClass(processInfo.obj.nodeStatus)">
          {{ getNodeText }}
        </span>
      </FormItem>
      <FormItem
        label="是否接入："
        v-if="processInfo.obj.nodeType !== NodeTypeEnum.MILEPOST"
      >
        {{
          processInfo.obj.accessStatus === AccessStatusEnum.ACCESS ? '是' : '否'
        }}
      </FormItem>
    </Form>
    <div id="examine" v-if="processInfo.nodeId && agreeType">
      <div class="form-value mb-[10px] items-center">
        <span
          :style="{
            color: '#f04631',
          }"
          v-if="agreeType == ProcessStatus.REJECTED"
        >
          拒绝
        </span>
        <span
          :style="{
            color: '#34e000',
          }"
          v-if="agreeType == ProcessStatus.COMPLETED"
        >
          同意
        </span>
        审批意见
      </div>
      <Input
        v-model="applyText"
        type="textarea"
        placeholder="请输入审批意见"
        :autosize="{ minRows: 4, maxRows: 12 }"
      />
    </div>
  </div>
  <ExamineProcess
    :hideType="5"
    :templateList="processInfo.processNodeList"
    :visible="true"
    :showBtn="false"
    class="dialog-examine-process"
    :isMobile="appStore.isMobile"
    :user="user"
    @confirm="handleConfirm"
    :class="[loading ? 'use-vxe-loading' : '']"
  />
  <Examine
    class="absolute right-[20px] bottom-[20px] left-[20px]"
    :processInfo="processInfo"
    :isMobile="appStore.isMobile"
    :user="user"
    showType="h5"
    :isShowUpdateBtn="false"
    @apply-node="handleApplyNode"
    @change-agree-type="handleChangeAgreeType"
  />
</template>
<script setup lang="ts">
import { applyNodeApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { ProcessStatus } from '@oa/views/documentManage/enum'

import { ref } from 'vue'
import { computed } from 'vue'

import { ElMessage } from 'element-plus'

import { Examine, ExamineProcess, Form, FormItem, Input } from '@monorepo/ui'

import { useAppStore, useUserStore } from '@/store'

import {
  AccessStatusEnum,
  NodeTypeEnum,
  StatusEnum,
  TechGroupTypeEnum,
} from '../types'

const props = withDefaults(
  defineProps<{
    processInfo: any
    nodeId: string
    planType: number
    showType: string
  }>(),
  {
    processInfo: () => ({ obj: {}, templateType: 4, processNodeList: [] }),
    nodeId: '',
    planType: 0,
    showType: 'h5',
  }
)

const user = useUserStore()
const appStore = useAppStore()

user.getUserListAndMap()

interface FormType {
  techGroup: TechGroupTypeEnum
  name: string
  accessStatus: AccessStatusEnum
}
const form = ref<FormType>({
  techGroup: TechGroupTypeEnum.SQUARE, // 流程的专业组
  name: '', // 名称
  accessStatus: AccessStatusEnum.ACCESS, // 接入状态 1-接入 0-不接入
})

/**
 * 获取当前节点类型
 */
const getNodeTypeLabel = (nodeType: NodeTypeEnum) => {
  switch (nodeType) {
    case NodeTypeEnum.TECHNOLOGY:
      return '技术工作节点'
    case NodeTypeEnum.QUALITY:
      return '质量工作节点'
    case NodeTypeEnum.MILEPOST:
      return '里程碑'
    default:
      return ''
  }
}

const getDays = (value: string) => {
  const workDuration = Number(value || 0)
  return Math.floor(workDuration / (24 * 60))
}

const getHours = (value: string) => {
  const workDuration = Number(value || 0)
  return Number(((workDuration % (24 * 60)) / 60).toFixed(1))
}

const actualDuration = computed(() => {
  let actualWorkDuration = Number(props.processInfo.obj.actualWorkDuration || 0)
  const days = Math.floor(actualWorkDuration / (24 * 60))
  const hours = Number(((actualWorkDuration % (24 * 60)) / 60).toFixed(1))
  return `${days}天${hours}小时`
})

const contentWidth = computed(() => {
  return document.documentElement.clientWidth - 28 + 'px'
})

/**
 * 节点状态
 */
const getClass = computed(() => (nodeStatus: StatusEnum) => {
  switch (nodeStatus) {
    case 1:
      return 'un_start'
    case 2:
      return 'start'
    case 3:
      return 'apply'
    case 4:
      return 'complete'
    case 5:
      return 'delay'
    case 6:
      return 'reject'
    default:
      break
  }
})
const statusLabelMaps: Record<StatusEnum, string> = {
  1: '未启动',
  2: '已启动',
  3: '审核中',
  4: '已完成',
  5: '已延迟',
  6: '已驳回',
  7: '已终止',
}

const getNodeText = computed(() => {
  let nodeStatus = props.processInfo.obj.nodeStatus
  return statusLabelMaps[nodeStatus as StatusEnum]
})

const handleConfirm = () => {}

const agreeType = ref(null)
const handleChangeAgreeType = (_agreeType: any) => {
  agreeType.value = _agreeType
}

const applyText = ref('')
const emit = defineEmits(['apply-node-success'])
// 审批
const loading = ref(false)
const handleApplyNode = async (_agreeType: any) => {
  const userId = user.userInfo?.userId
  if (!userId) {
    return
  }
  loading.value = true
  try {
    const res = await applyNodeApi({
      nodeId: props.processInfo.nodeId,
      processStatus: _agreeType,
      description: applyText.value,
      loginId: userId,
    })
    if (res.status) {
      ElMessage.success('审批成功')
      emit('apply-node-success')
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}
</script>
<style lang="scss" scoped>
.drawer-content {
  position: relative;
  overflow: auto;

  .el-form {
    .el-select {
      width: 100%;
    }

    .el-form-item {
      margin-bottom: 5px;
    }

    padding: 0 60px 0 40px;

    .star {
      font-size: 18px;
      color: var(--text-primary);
    }

    .square {
      width: 16px;
      height: 16px;
      background-color: var(--text-primary);
    }

    .triangle {
      position: relative;
      bottom: 4px;
      width: 0;
      height: 0;
      border: 10px solid transparent;
      border-bottom: 17px solid var(--text-primary);
    }

    .node-attribute {
      display: block;

      .node-attribute-content {
        position: relative;
        left: -35px;
        min-width: v-bind(contentWidth);
        min-height: v-bind(contentWidth);
        margin: 0 auto;
        border-width: 0.5px;
        border-image-source: url('@workFlow/assets/images/border_3.png');
        border-image-slice: 1;
        border-image-width: 1 1 1 1;
        border-image-repeat: repeat;

        .square-inner {
          position: absolute;
          top: 4px;
          left: 4px;
          width: calc(100% - 8px);
          height: calc(100% - 8px);
          padding: 0px;

          .item {
            position: relative;
            width: calc(98% / 3);
            height: calc(98% / 3);
            margin-right: 1%;
            margin-bottom: 1%;
            overflow: hidden;
            font-size: 12px;
            .time {
              line-height: 16px;
            }

            .time-no-access {
              // 文字增加删除线
              text-decoration: line-through;
            }
          }
        }

        .flex {
          display: flex;
          flex-wrap: wrap;

          .item {
            display: flex;
            flex-direction: column;
            flex-grow: 1;
            align-items: center;
            justify-content: center;
            line-height: 2;
            color: var(--text-primary);
            text-align: center;

            /* 子元素按1/n的比例进行拉伸 */
            background-color: var(--fill-light);
            border-radius: 8px;
            box-shadow: 3px 3px 5px rgb(0 0 0 / 30%);

            &:nth-of-type(3n) {
              margin-right: 0;
            }

            &:nth-of-type(n + 7) {
              margin-bottom: 0;
            }

            .delay-desc {
              color: var(--error-color);
            }
          }

          .duty-user,
          .approveUser {
            position: relative;
            width: calc(100% - 20px);
            padding: 0 10px;
            text-align: left;
            span {
              font-size: 12px;
            }
          }
        }
      }
    }

    .node-status {
      font-size: 16px;
    }

    .un_start {
      color: #808080;
    }

    .start {
      color: #2a82e4;
    }

    .apply {
      color: #6b823b;
    }

    .complete {
      color: #63ba86;
    }

    .delay {
      color: #ff8d1a;
    }

    .reject {
      color: #d43030;
    }

    .associated-subprocess,
    .other-node {
      width: 136px;
    }
  }

  .status-btns {
    margin: 10px 0;
  }

  .associated-sub-btns {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-gap: 10px;
    margin-top: 8px;

    .associated-sub-item {
      display: flex;
      justify-content: space-between;
    }

    :deep(.link-node-name) {
      margin: 0;

      span {
        text-decoration: underline;
      }
    }
  }
}

.home-or-end {
  position: fixed;
  right: 15px;
  bottom: 100px;
  display: flex;
  flex-direction: column;

  .el-button + .el-button {
    margin-top: 4px;
    margin-left: 0;
  }

  :deep(.el-button) {
    width: 32px !important;
    height: 32px !important;
    .el-icon {
      position: relative;
      left: 2px !important;
    }
  }
}

.dialog-examine-process {
  padding-left: 20px !important;
}
</style>

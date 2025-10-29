<template>
  <div class="examine-table" ref="Table">
    <vxe-table
      :data="tableData"
      :height="tableHeight"
      align="center"
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      :scroll-y="{ enabled: true, gt: 0 }"
      :row-config="{
        height: 68,
      }"
      :loading="loading"
    >
      <vxe-column type="seq" width="70" title="序号" />
      <vxe-column field="processName" title="流程" min-width="140" />
      <vxe-column field="name" title="节点" width="140" />
      <vxe-column field="handleUser" title="责任人" width="120" />
      <vxe-column field="applyUser" title="审核人" width="120" />
      <vxe-column field="scheduledStartTime" title="最早时间" width="220">
        <template #default="{ row }">
          <div>
            <div v-if="row.scheduledStartTime">
              {{ row.scheduledStartTime }} (开始)
            </div>
            工时:
            <span class="text-(--primary-color)">
              {{ convertHoursToDaysHours(row.workDuration) }}
            </span>
            <div v-if="row.scheduledEndTime">
              {{ row.scheduledEndTime }} (结束)
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="scheduledLastStartTime" title="最晚时间" width="220">
        <template #default="{ row }">
          <div>
            <div v-if="row.scheduledLastStartTime">
              {{ row.scheduledLastStartTime }} (开始)
            </div>
            <div v-if="row.scheduledLastEndTime">
              {{ row.scheduledLastEndTime }} (结束)
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="actualStartTime" title="实际时间" width="220">
        <template #default="{ row }">
          <div>
            <div v-if="row.actualStartTime">
              {{ row.actualStartTime }} (开始)
            </div>
            <div v-if="row.actualWorkDuration">
              工时:
              <span class="text-(--primary-color)">
                {{ convertHoursToDaysHours(row.actualWorkDuration) }}
              </span>
            </div>
            <div v-if="row.actualEndTime">{{ row.actualEndTime }} (结束)</div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="description" title="节点状态" width="80">
        <template #default="{ row }">
          <span class="node-status" :class="getClass(row.nodeStatus)">
            {{ statusLabelMaps[row.nodeStatus] }}
          </span>
        </template>
      </vxe-column>
      <vxe-column field="delayDescription" title="描述" width="250px">
        <template #default="{ row }">
          <div>
            <div class="description" v-if="row.delayDescription">
              延迟描述:
              <span class="text-container">
                {{ row.delayDescription }}
              </span>
            </div>
            <div class="description" v-if="row.description">
              审批描述:
              <span class="text-container">
                {{ row.description }}
              </span>
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column
        field="operate"
        title="操作"
        width="160"
        fixed="right"
        v-if="hasAuth('节点操作', route)"
      >
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="start(row)"
            v-if="showStartNode(row)"
          >
            开始
          </el-button>
          <el-button
            link
            type="primary"
            @click="submit(row)"
            v-if="showDoneNode(row.nodeStatus)"
          >
            完成
          </el-button>
          <el-button
            link
            type="primary"
            @click="showDelayDialog(row)"
            v-if="showDelayedNode(row)"
          >
            延时
          </el-button>
          <el-button link type="primary" @click="goto(row)">跳转</el-button>
        </template>
      </vxe-column>
    </vxe-table>
    <el-pagination
      layout="total, sizes, prev, pager, next"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <!-- 提交流程确认 -->
    <el-dialog
      v-model="visibleExamineProcess"
      modal
      title="提交"
      description=" "
      submit-text="确认"
      :width="appStore.isMobile ? '90%' : '30%'"
      :close-on-click-modal="false"
    >
      <ExamineProcess
        :hideType="5"
        :templateList="newMeetingTemplate"
        :visible="visibleExamineProcess"
        @cancel="visibleExamineProcess = false"
        class="dialog-examine-process"
        @confirm="handleSubmit"
        :isMobile="appStore.isMobile"
        :user="user"
        :class="[loading ? 'use-vxe-loading' : '']"
      />
    </el-dialog>

    <!-- 延迟弹窗 -->
    <el-dialog v-model="delayDialogVisible" width="380">
      <template #header>
        <div style="font-size: 14px">延迟原因</div>
      </template>
      <el-select v-model="delayText" class="m-2" placeholder="请选择延迟原因">
        <el-option
          v-for="item in workFlowStore.nodeDelayList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="delayDialogVisible = false">取消</el-button>
          <el-button @click="delay" type="primary" :disabled="!delayText">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { hasAuth } from '@common/directive/vAuth'
import { useElementSize } from '@vueuse/core'
import { cloneDeep, debounce } from 'lodash-es'

import { computed, onBeforeMount, onMounted, ref } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import { ExamineProcess } from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import { operationApi } from '@/api/node'
import { getProcessAssignList } from '@/api/processExamine/index'
import { Record } from '@/api/processExamine/types'
import { useAppStore, useUserStore, useWorkFlowStore } from '@/store'
import Bus from '@/utils/eventbus'
import { useOptions } from '@/views/flow/hooks/useOptionsList'
import { StatusEnum } from '@/views/flow/types'

const router = useRouter()
const user = useUserStore()
const appStore = useAppStore()
const workFlowStore = useWorkFlowStore()
const route = useRoute()

const { getOptions } = useOptions()
if (!workFlowStore.nodeDelayList.length) {
  getOptions('NODE_DELAY_LIST')
}

const Table = ref()
const { height } = useElementSize(Table)

const showDoneNode = (nodeStatus: StatusEnum) => {
  return (
    nodeStatus === StatusEnum.START ||
    nodeStatus === StatusEnum.DELAY ||
    nodeStatus === StatusEnum.REJECT
  )
}

const showDelayedNode = (node: Record) => {
  return node.nodeStatus == StatusEnum.REJECT
  // if (node.nodeStatus == StatusEnum.START) {
  //   if (node.delayDescription || node.description) {
  //     return false
  //   }
  // }

  // if (
  //   node.nodeStatus == StatusEnum.UN_START ||
  //   node.nodeStatus == StatusEnum.START ||
  //   node.nodeStatus == StatusEnum.REJECT
  // ) {
  //   return true
  // }
}

const showStartNode = (node: Record) => {
  return node.nodeStatus === StatusEnum.UN_START
}

const tableHeight = computed(() => {
  return height.value - 40
})

const tableData = ref<Record[]>([])
const total = ref(0)
const loading = ref(true)

const debounceGetList = debounce(async () => {
  try {
    const res = await getProcessAssignList({
      ...queryParams.value,
    })
    if (res.status) {
      tableData.value = res.info.records
      total.value = res.info.total
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}, 200)

const getList = async (hideLoading = false) => {
  if (!hideLoading) {
    loading.value = true
  }
  debounceGetList()
}

const queryParams = ref({
  current: 1,
  size: 10,
})

onBeforeMount(() => {
  Bus.$off('changeParams')
})
onMounted(() => {
  Bus.$on('changeParams', (data: any) => {
    queryParams.value = {
      ...queryParams.value,
      ...data,
      current: 1,
    }
    getList()
  })
  getList()
})

/**
 * 将工时转换为天和小时的组合（每天按8小时计算）
 * @param hours 总工时（支持小数，如7.5）
 * @returns 格式化的字符串，例如 "1天1小时" 或 "7.5小时"
 */
const convertHoursToDaysHours = (hours: number): string => {
  // 计算完整的天数和剩余小时
  const days: number = Math.floor(hours / 24)
  const remainingHours: number = hours % 24

  // 截断到一位小数（直接丢弃第二位及之后的小数）
  const formattedHours = Math.floor(remainingHours * 10) / 10

  // 构建结果字符串
  let result: string[] = []
  if (days > 0) result.push(`${days}天`)
  if (formattedHours > 0) result.push(`${formattedHours}小时`)

  // 处理边界情况（如0小时）
  return result.join('') || '0小时'
}

// 输出：1天1.4小时

const handleSizeChange = (val: number) => {
  queryParams.value.size = val
  getList()
}
const handleCurrentChange = (val: number) => {
  queryParams.value.current = val
  getList()
}

/**
 * 节点按钮
 */
const statusLabelMaps: { [key: number]: string } = {
  1: '未启动',
  2: '已启动',
  3: '审核中',
  4: '已完成',
  5: '已延迟',
  6: '已驳回',
  7: '已终止',
}

/**
 * 节点状态
 */
const getClass = computed(() => (nodeStatus: number) => {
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

// 延迟
const delayDialogVisible = ref(false)
const delayText = ref('')

// const currentNode = ref<Record>()
const nodeType = ref('')
const showDelayDialog = (row: any, type?: string) => {
  delayDialogVisible.value = true
  // currentNode.value = row
  query.row = row
  nodeType.value = type || ''
}
const delay = async () => {
  const id = query.row?.id
  if (!id) {
    return
  }

  const newMeetingTemplate = await getMeetingTemplate(query.row)

  try {
    delayDialogVisible.value = false
    const { status } = await operationApi({
      nodeId: id,
      nodeStatus:
        nodeType.value == 'start' ? StatusEnum.START : StatusEnum.APPLY,
      description: delayText.value,
      nodeVos: newMeetingTemplate,
    })
    if (status) {
      getList()
      ElMessage.success('节点延时成功')
      // 异步状态监听
      asyncStatusListener()
    }
  } catch (error) {
    console.log(error)
  }
}

/**
 * 异步状态监听
 */
const asyncStatusListener = async () => {
  let count = 3
  while (count > 0) {
    count--
    await sleep(1000)
    await getList(true)
  }
}

const submit = async (row: Record) => {
  if (!row?.id) {
    return
  }
  const newMeetingTemplate = await getMeetingTemplate(row)
  query.row = row
  query.nodeStatus = StatusEnum.APPLY
  query.nodeVos = newMeetingTemplate
  query.cb = () => {
    getList()
    ElMessage.success('节点更新成功')
  }
  visibleExamineProcess.value = true
}

/**
 * 获取模版信息
 */
const meetingTemplate = ref<any[]>([])
const getTemplateConfig = async () => {
  if (!user.userInfo?.userId) {
    return setTimeout(() => {
      getTemplateConfig()
    }, 300)
  }

  const { status, info } = await getTemplateConfigApi({
    templateType: 4,
    // @ts-ignore
    systemId: appStore.systemId || '',
    loginId: user.userInfo.userId || '',
  })
  if (status) {
    meetingTemplate.value = info
  }
}
onMounted(() => {
  getTemplateConfig()
})

const visibleExamineProcess = ref(false)
const newMeetingTemplate = ref<any>([])

const getMeetingTemplate = async (row: Record) => {
  let _newMeetingTemplate = cloneDeep(meetingTemplate.value)
  if (_newMeetingTemplate.length === 0) {
    await getTemplateConfig()
    _newMeetingTemplate = cloneDeep(meetingTemplate.value)
    ElMessage.error('没有找到审批流程，请稍后重试')
    return
  }

  _newMeetingTemplate.forEach((item: any) => {
    if (item.nodeType == 6 || item.nodeType == 2) {
      const userInfo = user.getUserInfoById(row.applyUserId)
      if (userInfo) {
        item.handleInfos.push({
          ...userInfo,
          id: userInfo.value,
        })
      }
    }
  })

  newMeetingTemplate.value = _newMeetingTemplate

  return _newMeetingTemplate
}

const query: any = {
  row: {},
  nodeStatus: '',
  nodeVos: [],
  cb: () => {},
}

const start = async (row: Record) => {
  if (!row?.id) {
    return
  }

  const newMeetingTemplate = await getMeetingTemplate(row)
  query.row = row
  query.nodeStatus = StatusEnum.START
  query.nodeVos = newMeetingTemplate
  query.cb = () => {
    getList()
    ElMessage.success('节点已开始')
  }
  visibleExamineProcess.value = true
}

const handleSubmit = async () => {
  const { status, info } = await operationApi({
    nodeId: query.row.id,
    nodeStatus: query.nodeStatus,
    nodeVos: query.nodeVos,
  })
  if (status) {
    query.cb?.()
    visibleExamineProcess.value = false
    asyncStatusListener()
  } else if (
    info === 'needToWriteDelayDescription' &&
    (query.row.nodeStatus === StatusEnum.UN_START ||
      query.row.nodeStatus === StatusEnum.START ||
      query.row.nodeStatus === StatusEnum.REJECT)
  ) {
    // 点击启动时，如果发生延迟时
    visibleExamineProcess.value = false
    delayDialogVisible.value = true
  }
}

/**
 * 跳转
 */
const goto = (row: Record) => {
  workFlowStore.setGotoFlowInfo({
    ...row,
    reqId: row.id,
  })
  router.push('/flow')
}
</script>

<style lang="scss" scoped>
.examine-table {
  height: 100%;
  overflow: hidden;
}

:deep(.el-pagination) {
  display: flex;
  justify-content: center;
  height: 40px;
  text-align: center;
  background-color: var(--vxe-table-body-background-color);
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

.description {
  display: flex;
  align-items: center;

  .text-container {
    display: inline-block;
    width: 180px; /* 设置容器的宽度 */
    word-wrap: break-word; /* 允许长单词或 URL 换行 */
    overflow-wrap: break-word; /* 现代浏览器推荐使用 overflow-wrap */
    white-space: normal; /* 默认值，允许文本换行 */
  }
}
</style>

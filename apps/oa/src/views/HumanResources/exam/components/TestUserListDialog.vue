<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            考试人员列表
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <div class="flex w-full items-center gap-[10px]">
            <Input
              v-model="form.searchText"
              placeholder="输入姓名"
              size="small"
              :prefix-icon="Search"
              style="width: 160px"
            />
            <Select
              v-model="form.status"
              size="small"
              style="width: 100px"
              clearable
            >
              <SelectOption value="1" label="已通过" />
              <SelectOption value="2" label="未通过" />
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Button size="small" @click="handleExportExcel">
              <svg-icon icon-class="excel" size="12px" />
              <span class="ml-[5px]">导出</span>
            </Button>
            <Button size="small" @click="handleSendDDConfirm">
              <svg-icon icon-class="DD" size="12px" color="#409eff" />
              <span class="ml-[5px]">一键发送DD通知</span>
            </Button>
          </div>
        </div>

        <div class="mt-[12px]">
          <vxe-table
            ref="tableRef"
            :data="list"
            :height="height - 40"
            :scroll-y="{ enabled: true, gt: 100 }"
            align="center"
            :row-config="{ isHover: true, height: 50 }"
            show-overflow
            border="none"
          >
            <vxe-column type="checkbox" width="50" />
            <vxe-column field="seq" type="seq" width="70" />

            <vxe-column field="nickname" title="姓名" width="120">
              <template #default="{ row }">
                <Tag size="small">
                  {{ row.nickname }}
                </Tag>
              </template>
            </vxe-column>

            <vxe-column field="deptName" title="部门" width="160">
              <template #default="{ row }">
                {{ row.deptName }}
              </template>
            </vxe-column>
            <vxe-column field="taskTitle" title="考试名称" min-width="160" />
            <vxe-column field="totalScore" title="试卷总分" width="100" />
            <vxe-column field="passScore" title="合格分数" width="100" />
            <vxe-column field="score" title="成绩" sortable width="100" />
            <vxe-column field="_duration" title="用时" width="200">
              <template #default="{ row }">
                {{ row._duration }}
              </template>
            </vxe-column>
            <vxe-column field="repeatExamCount" title="补考次数" width="100" />
            <vxe-column field="_status" title="状态" width="100">
              <template #default="{ row }">
                <div>
                  <div class="flex items-center justify-center gap-[10px]">
                    <Tag
                      :type="row.whetherPass ? 'success' : 'danger'"
                      size="small"
                    >
                      {{ row._status }}
                    </Tag>
                  </div>
                </div>
              </template>
            </vxe-column>

            <vxe-column title="操作" width="200" fixed="right">
              <template #default="{ row }">
                <div class="btns">
                  <Button
                    size="small"
                    class="dd-send flex items-center !p-[5px]"
                    v-if="!row.whetherPass"
                    @click="handleSendDD(row)"
                  >
                    <svg-icon icon-class="DD" size="12px" color="#409eff" />
                    <span class="ml-[5px]">提醒补考</span>
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
    </BaseDialog>

    <Dialog
      title="待补考用户"
      v-model:visible="showDDConfirmDialog"
      :width="isMobile ? '100%' : '40%'"
      append-to-body
      modal-class="user-select-confirm"
    >
      <div class="flex flex-wrap gap-[10px]">
        <Tag v-for="item in ddUserList" :key="item.id">
          {{ item.nickname }}
        </Tag>
      </div>

      <template #footer>
        <div>
          <Button @click="showDDConfirmDialog = false" size="small">
            关闭
          </Button>
          <Button @click="sendDDMsg" type="primary" size="small">发送</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'
import { VxeTableInstance } from 'vxe-table'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  BaseDialog,
  Button,
  Dialog,
  Input,
  Select,
  SelectOption,
  Tag,
} from '@monorepo/ui'

import { getExamUserListApi, sendDDApi } from '@oa/api/exam'
import { ExamUserListRecord, QueryTypeEnum } from '@oa/api/exam/types'
import { useAppStore, useExamStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import { getDuration } from '../utils/index'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const Exam = useExamStore()
const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)
const showDDConfirmDialog = ref(false)

const form = ref({
  searchText: '',
  status: '',
})

const tableData = ref<ExamUserListRecord[]>([])

const list = computed(() => {
  let data = []
  console.log(form.value.status, '---form.value.status---')

  if (form.value.status) {
    data = tableData.value.filter((i) => {
      if (form.value.status === '1') {
        return i.whetherPass
      } else {
        return !i.whetherPass
      }
    })
  } else {
    data = tableData.value
  }

  if (!form.value.searchText) {
    return data
  }
  return data.filter((i) => {
    if (PinyinMatch.match(i.nickname, form.value.searchText)) {
      return i
    }
  })
})

// 补考用户列表
const ddUserList = ref<ExamUserListRecord[]>([])

const tableRef = ref<VxeTableInstance>()
const handleExportExcel = () => {
  tableRef.value?.exportData({
    columns: tableRef.value
      ?.getColumns()
      .filter((item) => item.type !== 'checkbox' && item.title !== '操作'),
    filename: '考试人员列表',
  })
}

const handleSendDDConfirm = () => {
  ddUserList.value = list.value.filter((item) => !item.whetherPass)
  showDDConfirmDialog.value = true
}

const getExamUserList = async (row: any) => {
  const res = await getExamUserListApi(row)
  if (res.status) {
    tableData.value = res.info.records.map((item: any) => {
      item._duration = getDuration(item.startTime, item.submitTime)
      item._status = item.whetherPass ? '已通过' : '未通过'
      item.deptName = getDeptName(item.deptId)
      return item
    })
  }
}

const getDeptName = (deptId: string) => {
  const dept: any = Exam.deptList.find((item: any) => item.id === deptId)
  return dept?.deptName || '-'
}

const handleSendDD = async (row: any) => {
  console.log(row, '---row---')
  const res = await sendDDApi(examTask.value.id || row.examTaskId, [row.userId])
  if (res.status) {
    ElMessage.success(`已提醒 ${row.nickname} 补考`)
  }
}

const sendDDMsg = async () => {
  showDDConfirmDialog.value = false
  const res = await sendDDApi(
    examTask.value.id || examTask.value.examTaskId,
    ddUserList.value.map((item) => item.userId)
  )
  if (res.status) {
    ElMessage.success('发送成功')
  }
}

const examTask = ref()
onMounted(() => {
  eventbus.$on('showExamUserList', (data: any) => {
    examTask.value = data
    getExamUserList(data)
  })
})
onBeforeUnmount(() => {
  eventbus.$off('showExamUserList')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table--render-wrapper) {
  background-color: var(--bg-page) !important;
  .vxe-header--column {
    background-color: var(--bg-page) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--bg-page) !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--bg-page) !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
.dd-send {
  &:hover {
    :deep(use) {
      fill: #409eff;
    }
  }
}
</style>

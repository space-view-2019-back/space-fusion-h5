<template>
  <div class="send-handle h-full pt-[8px]" ref="TableContainerRef">
    <div class="search-form flex items-center p-[12px]">
      <Form
        :model="form"
        label-width="auto"
        label-position="left"
        :inline="true"
      >
        <FormItem label="传阅标题" show-type="search">
          <Input
            v-model="form.title"
            placeholder="请输入"
            clearable
            class="!w-[200px]"
            @keydown="getList"
          />
        </FormItem>
      </Form>
    </div>

    <div class="table-container">
      <vxe-table
        :data="tableData"
        :scroll-y="{ enabled: true, gt: 0 }"
        show-overflow
        ref="TableRef"
        :height="height - 100"
        align="center"
        border="none"
        stripe
        :row-config="{ isHover: true }"
        :auto-resize="false"
      >
        <vxe-column type="seq" width="70" />
        <vxe-column title="提交人" width="100">
          <template #default="{ row }">
            <div class="flex w-full items-center justify-center">
              <Tag type="primary" effect="light">
                {{ row.submitUser.nickname }}
              </Tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="subject" title="发文标题" />
        <vxe-column field="age" title="实例状态" width="100">
          <template #default="{ row }">
            <Tag :type="getStatusType(row.processStatus)" effect="plain">
              {{ getStatus(row.processStatus) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="handleNode" title="当前审批节点" width="200" />
        <vxe-column field="createAt" title="创建时间" width="200" />
        <vxe-column field="updateAt" title="修改时间" width="200" />

        <vxe-column title="操作" fixed="right" width="200">
          <template #default="{ row }">
            <Button :link="true" @click="handleDetail(row)" type="primary">
              详情
            </Button>

            <Button
              :link="true"
              @click="onOpen(row)"
              type="danger"
              v-auth="['新增或更新菜单', useRoute()]"
            >
              删除
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <div class="pagination-container justify-center">
      <Pagination
        :total="total"
        :page-size="form.size"
        :current="form.current"
        :page-sizes="pageSizes"
        class="justify-center"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 详情弹窗 -->
    <!-- <SendDocumentInfo
      v-model:visible="treatInfoVisible"
      :nodeId="nodeId"
      @revoke="getList"
      @preview="handlePreview"
      :processInfo="processInfo"
      @apply-node-success="handleApplyNodeSuccess"
    /> -->

    <!-- 传阅弹窗 -->
    <ReadDocInfo
      v-model:visible="treatInfoVisible"
      :nodeId="nodeId"
      :processInfo="processInfo"
      @preview="handlePreview"
      @apply-node-success="handleApplyNodeSuccess"
      @get-list="getList"
    />

    <!-- 预览 -->
    <Preview v-model:visible="previewVisible" :previewData="previewData" />

    <!-- 删除弹窗 -->
    <ConfirmDialog
      v-model:visible="removeDialogVisible"
      :title="`确定删除【${removeData?.handleNode}】吗？`"
      @confirm="removeConfirm"
      :class="[{ 'use-vxe-loading': removeLoading }]"
    />
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import type { VxeTableProps } from 'vxe-table'

import { onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import {
  Button,
  ConfirmDialog,
  Form,
  FormItem,
  Input,
  Pagination,
  Tag,
} from '@monorepo/ui'

import {
  getSendDetailApi,
  getSendListApi,
} from '@oa/api/space-cloud-office-platform/documentManage'
import type {
  getSendDetailRES,
  GetSendListRecord,
} from '@oa/api/space-cloud-office-platform/types/documentManageModel'
import { useAppStore } from '@oa/store'

import { ProcessStatus, ProcessStatusMap } from '../enum'
import { useRemoveDialog } from '../hooks'
import Preview from './Preview.vue'
import ReadDocInfo from './ReadDocInfo.vue'

const app = useAppStore()

const props = withDefaults(
  defineProps<{
    activeTab?: string
  }>(),
  {
    activeTab: '',
  }
)
const TableContainerRef = ref<HTMLElement>()
const TableRef = ref<VxeTableProps>()
const { height } = useElementSize(TableContainerRef)

const form = ref({
  title: '',
  type: '11',
  current: 1,
  size: 10,
})

const total = ref(0)
const pageSizes = ref([10, 20, 30, 40])

watch(
  [() => app.containerSize.width],
  debounce(() => {
    // @ts-ignore
    TableRef.value?.recalculate(true)
  }, 100)
)

const {
  dialogVisible: removeDialogVisible,
  loading: removeLoading,
  submit: handleRemoveConfirm,
  onOpen,
  removeData,
} = useRemoveDialog()

const removeConfirm = () => {
  handleRemoveConfirm(getList)
}

const handleSizeChange = (size: number) => {
  form.value.size = size
  form.value.current = 1
  getList()
}

const getStatus = (status: number) => {
  // @ts-ignore
  return ProcessStatusMap[status] || status
}

// 获取审批结果类型
const getStatusType = (status: number) => {
  switch (status) {
    case ProcessStatus.COMPLETED:
      return 'success'
    case ProcessStatus.REJECTED:
      return 'danger'
    case ProcessStatus.IN_PROGRESS:
      return 'primary'
    case ProcessStatus.UN_START:
      return 'info'
    case ProcessStatus.REVOKED:
      return 'warning'
    default:
      return 'warning'
  }
}

// 分页
const handleCurrentChange = (current: number) => {
  form.value.current = current
  getList()
}

// 详情
const treatInfoVisible = ref(false)
const processInfo = ref<getSendDetailRES>()
const nodeId = ref(0)
const handleDetail = async (row: any) => {
  nodeId.value = row.id
  const res = await getSendDetailApi(row.id)
  if (res.status) {
    if (res.info.obj.files) {
      if (typeof res.info.obj.files === 'string') {
        res.info.obj.files = JSON.parse(res.info.obj.files)
      }
      // 获取提交人部门
      // @ts-ignore
      res.info.department = row.submitUser.department
    }
    processInfo.value = res.info
    treatInfoVisible.value = true
  }
}

// 预览
const previewVisible = ref(false)
const previewData = ref('') // 预览数据 URL
const handlePreview = (row: any) => {
  console.log(row, 'row')

  previewData.value = row
  previewVisible.value = true
}

const loading = ref(false)
const tableData = ref<GetSendListRecord[]>([])
const getList = debounce(async () => {
  if (props.activeTab === '传阅查询') {
    loading.value = true
    try {
      const res = await getSendListApi({
        current: form.value.current,
        size: form.value.size,
        systemId: app.systemId || '',
        dataKey: form.value.title,
        templateType: '1',
      })
      if (res.status) {
        tableData.value = res.info.records
        total.value = res.info.total
      }
    } finally {
      loading.value = false
    }
  }
}, 300)

const handleApplyNodeSuccess = async () => {
  const res = await getSendDetailApi(nodeId.value)
  if (res.status) {
    if (res.info.obj.files) {
      if (typeof res.info.obj.files === 'string') {
        res.info.obj.files = JSON.parse(res.info.obj.files)
      }
    }
    processInfo.value = res.info
  }
}

watch(
  () => props.activeTab,
  () => {
    if (props.activeTab === '传阅查询') {
      getList()
    }
  }
)

// 传阅
const transferReadVisible = ref(false)
const transferRead = async (row: any) => {
  console.log(row, 'row')
  nodeId.value = row.id
  const res = await getSendDetailApi(row.id)
  if (res.status) {
    if (res.info.obj.files) {
      if (typeof res.info.obj.files === 'string') {
        res.info.obj.files = JSON.parse(res.info.obj.files)
      }
    }
    processInfo.value = res.info
    transferReadVisible.value = true
  }
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.send-handle {
  background-color: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-bottom-right-radius: var(--tab-radius);
  // 下圆角
  border-bottom-left-radius: var(--tab-radius);

  .search-form {
    margin-bottom: 8px;

    .search-form-item {
      margin-bottom: 0;
    }
  }

  .table-container {
    overflow: hidden;
  }
}
</style>

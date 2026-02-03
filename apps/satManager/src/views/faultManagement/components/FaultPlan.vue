<template>
  <div
    class="mt-[8px] flex h-[calc(100%-8px)] flex-col overflow-hidden rounded-2xl border border-(--border-dark) bg-(--fill-dark) px-4 py-2"
  >
    <Button
      type="info"
      size="small"
      class="pr mb-4 ml-auto"
      @click="openConfigDrawer"
    >
      新增规则
    </Button>
    <div class="flex-1 overflow-hidden" ref="tableContainer">
      <vxe-table
        show-overflow
        ref="tableRef"
        :row-config="{ height: 48 }"
        :height="height"
        :data="tableData"
        :loading="loading"
        align="center"
        :auto-resize="false"
        :scroll-y="{ enabled: true, gt: 0 }"
      >
        <vxe-column type="seq" width="90" title="序号" />
        <vxe-column field="code" title="故障编号" />
        <vxe-column field="name" title="故障名称" width="160" show-overflow />
        <vxe-column
          field="description"
          title="故障描述"
          width="160"
          show-overflow
        />
        <vxe-column field="level" title="故障等级">
          <template #default="{ row }">
            {{ getLevel(row.level) }}
          </template>
        </vxe-column>
        <vxe-column field="dutySubsystem" title="责任分系统"></vxe-column>
        <vxe-column field="relatedSubsystems" title="相关分系统"></vxe-column>
        <vxe-column field="assoComponent" title="关联部件" />
        <vxe-column field="status" title="校审状态">
          <template #default="{ row }">
            <Tag size="small" :type="getStatusType(row.status)">
              {{ getLabel(row.status) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="校对人" width="220">
          <template #default="{ row }">
            <div class="flex-tag">
              <Tag
                size="small"
                v-for="item in row.verify || []"
                :key="item"
                type="success"
              >
                {{ getUserNickname(item) }}
              </Tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="apply" title="审批人">
          <template #default="{ row }">
            <div class="flex-tag">
              <Tag
                size="small"
                v-for="item in row.apply || []"
                :key="item"
                type="success"
              >
                {{ getUserNickname(item) }}
              </Tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="updateTime" title="更新时间" sortable />
        <vxe-column title="操作" width="140">
          <template #default="{ row }">
            <Button
              link
              type="danger"
              size="small"
              @click="delRow(row)"
              class="del-btn"
            >
              删除
            </Button>
            <Button link type="primary" size="small" @click="changeStatus(row)">
              禁用
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Tag } from '@monorepo/ui'

import { useAppStore, useFaultManagementStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { createTemplate } from '../hooks/useCreateData'

// Stores
const appStore = useAppStore()
const FMStore = useFaultManagementStore()
const route = useRoute()

// Refs
const tableRef = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement | null>(null)
const loading = ref(false)
const tableData = ref<any[]>([])
const { height } = useElementSize(tableContainer)

// Computed
const satelliteId = computed(() => appStore.satellite?.id)

onMounted(() => {
  tableData.value = Array.from({ length: 30 }).map((e, index) => {
    return {
      id: 10001 + index,
      code: 'E101',
      name: '模拟数据！！！',
      assoComponent: '关联部件',
      description: '请输入故障描述',
      level: Math.floor(Math.random() * 4) + 1,
      dutySubsystem: Math.random() > 0.5 ? '总体' : '控制',
      relatedSubsystems: Math.random() > 0.5 ? '星载机' : '星载机/电源',
      status: Math.floor(Math.random() * 4) + 1,
      verify: ['1001', '1002'],
      apply: ['1001'],
      updateTime: '2023-10-26 22:10:56',
    }
  })
})

const delRow = async (row: any) => {
  try {
    await ElMessageBox.confirm('是否确认删除？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    console.log('删除行:', row)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const getStatusType = (status: number) => {
  switch (status) {
    case 1:
      return 'success'
    case 2:
      return 'info'
    case 3:
      return 'info'
    case 4:
      return 'danger'
    default:
      return 'info'
  }
}

const getLevel = (level: number) => {
  switch (level) {
    case 1:
      return 'Ⅰ'
    case 2:
      return 'Ⅱ'
    case 3:
      return 'Ⅲ'
    case 4:
      return 'Ⅳ'
    default:
      return '--'
  }
}

const getLabel = (status: number) => {
  switch (status) {
    case 1:
      return '审核通过'
    case 2:
      return '校对中'
    case 3:
      return '审批中'
    case 4:
      return '校对失败'
    default:
      return '--'
  }
}

const changeStatus = async (row: any) => {
  try {
    await ElMessageBox.confirm('是否确认禁用？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    console.log('禁用行:', row)
    ElMessage.success('禁用成功')
  } catch {
    // 用户取消
  }
}

const getUserNickname = (userId: string) => {
  return userId === '1001' ? '王华' : '王晓明'
}

const openConfigDrawer = () => {
  ElMessage.warning('当前功能暂未开放')
  // if (!appStore.satellite?.id) {
  //   ElMessage.error('当前卫星不存在')
  //   return
  // }
  // FMStore.initData()
  // FMStore.setReadonly(false)
  // const flowMainData: any = {}
  // const preJudge: any = createTemplate()
  // preJudge.type = 201
  // preJudge.satelliteId = appStore.satellite.id
  // preJudge.typeId = ''
  // preJudge.formulaInfo.children[0].form.paramId = ''
  // flowMainData['201'] = preJudge
  // if (flowMainData['201'].handleConfig) {
  //   flowMainData['201'].handleConfig.config = {
  //     open: false,
  //     content: [],
  //   }
  // }
  // FMStore.setFlowMainData(flowMainData)
  // eventbus.$emit('showApplication', true)
}

watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    tableRef.value?.recalculate(true)
  }, 100)
)
</script>

<style lang="scss" scoped>
:deep(.vxe-table) {
  .del-btn {
    margin-right: 8px;
  }
  .flex-tag {
    display: flex;
    flex-wrap: wrap;
    height: 40px;
    align-items: center;
    justify-content: center;
    overflow: auto;
    padding: 4px;
    .el-tag {
      margin: 2px 2px 0px 2px;
    }
  }
}
</style>

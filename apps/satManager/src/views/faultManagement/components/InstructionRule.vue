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
        :loading="loading"
        :scroll-y="{ enabled: true, gt: 0 }"
        :auto-resize="false"
        :data="tableData"
        align="center"
      >
        <vxe-column type="seq" width="90" title="序号"></vxe-column>
        <vxe-column field="ruleType" title="规则类型">
          <template #default="{ row }">
            {{ row.ruleType === 1 ? '公有' : '私有' }}
          </template>
        </vxe-column>
        <vxe-column field="type" title="指令分类">
          <template #default="{ row }">
            {{ getInstruction(row.type) }}
          </template>
        </vxe-column>
        <vxe-column field="associativeIns" title="关联指令"></vxe-column>
        <vxe-column
          field="name"
          title="规则名称"
          min-width="120"
          show-overflow
        ></vxe-column>
        <vxe-column
          field="description"
          title="规则描述"
          min-width="120"
          show-overflow
        ></vxe-column>
        <vxe-column field="status" title="校审状态">
          <template #default="{ row }">
            <el-tag size="small" :type="getSatusType(row.status)">
              {{ getLabel(row.status) }}
            </el-tag>
          </template>
        </vxe-column>
        <vxe-column title="校对人" width="220">
          <template #default="{ row }">
            <div class="flex-tag">
              <el-tag
                size="small"
                v-for="item in row.verify || []"
                :key="item"
                type="success"
              >
                {{ getUserNickname(item) }}
              </el-tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="apply" title="审批人">
          <template #default="{ row }">
            <div class="flex-tag">
              <el-tag
                size="small"
                v-for="item in row.apply || []"
                :key="item"
                type="success"
              >
                {{ getUserNickname(item) }}
              </el-tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="updateTime" title="更新时间" sortable></vxe-column>
        <vxe-column title="操作" width="140">
          <template #default="{ row }">
            <el-popconfirm title="是否确认删除？" @confirm="delRow(row)">
              <template #reference>
                <Button link type="danger" size="small" class="del-btn">
                  删除
                </Button>
              </template>
            </el-popconfirm>
            <el-popconfirm title="是否确认禁用？" @confirm="changeStatus(row)">
              <template #reference>
                <Button link type="primary" size="small">禁用</Button>
              </template>
            </el-popconfirm>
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

// Refs
const tableRef = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement | null>(null)
const loading = ref(false)
const tableData = ref<any[]>([])
const { height } = useElementSize(tableContainer)

onMounted(() => {
  tableData.value = Array.from({ length: 30 }).map((e, index) => {
    return {
      id: 10001 + index,
      ruleType: Math.random() > 0.5 ? 1 : 2,
      type: Math.floor(Math.random() * 4) + 1,
      associativeIns: 'A001-OBC主开备关',
      name: '模拟数据！！！',
      description: '规则描述',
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
const getInstruction = (type: number) => {
  switch (type) {
    case 1:
      return '直接指令'
    case 2:
      return '间接指令'
    case 3:
      return '程控指令块'
    case 4:
      return '程控数据块'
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

const getSatusType = (status: number) => {
  switch (status) {
    case 1:
      return 'success'
    case 2:
      return ''
    case 3:
      return ''
    case 4:
      return 'danger'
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

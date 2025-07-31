<template>
  <div class="flex-1 overflow-hidden" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      show-header-overflow
      ref="xTable"
      :height="height"
      :column-config="{ resizable: true }"
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      align="center"
    >
      <!-- <vxe-column type="seq" width="70" fixed="left" title="序号" /> -->
      <vxe-column field="name" title="系统名称" width="160" />
      <vxe-column title="系统状态" width="160">
        <template #default="{ row }">
          <div class="flex flex-col items-center gap-2">
            <Tag :type="row.status === 1 ? 'danger' : 'success'">
              {{ row.status === 1 ? '维护中' : '正常' }}
            </Tag>
            <span v-if="row.maintenanceEndTime">
              {{ row.maintenanceEndTime }}
            </span>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="sort" title="序号" width="100" />
      <vxe-column title="系统类型" width="160">
        <template #default="{ row }">
          <Tag
            effect="plain"
            :type="
              row.relatedType === 1
                ? 'primary'
                : row.relatedType === 2
                  ? 'success'
                  : 'info'
            "
          >
            {{
              row.relatedType === 1
                ? '卫星相关'
                : row.relatedType === 2
                  ? '卫星分系统'
                  : '与卫星无关'
            }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="svg" title="图标" width="100" align="center">
        <template #default="{ row }">
          <div v-html="row.svg"></div>
        </template>
      </vxe-column>
      <vxe-column field="description" title="描述" min-width="200" />
      <vxe-column field="sysCode" title="系统代号" width="120" />
      <vxe-column field="pushTime" title="发布时间" width="160" />
      <vxe-column title="公用" width="120">
        <template #default="{ row }">
          <Tag effect="plain" :type="row.pubFlag === 1 ? 'primary' : 'success'">
            {{ row.pubFlag === 1 ? '公用' : '私有' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column title="操作" width="160">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button link type="primary" @click="handleEdit(row)">编辑</Button>
            <Popconfirm
              :title="`是否确认结束维护【${row.name}】？`"
              @confirm="handleEndMaintenance(row.id)"
              width="200"
              v-if="row.status === 1"
            >
              <template #reference>
                <Button link type="warning">结束维护</Button>
              </template>
            </Popconfirm>
            <Button
              v-else
              link
              type="danger"
              @click="openMaintenanceDialog(row)"
            >
              开始维护
            </Button>
            <Popconfirm
              :title="`是否确认删除【${row.name}】？`"
              @confirm="deleteSystem(row.id)"
              width="200"
            >
              <template #reference>
                <Button link type="danger">删除</Button>
              </template>
            </Popconfirm>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <AddOrEditSystem />
    <MaintenanceDialog />
  </div>
</template>
<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { VxeTableInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Popconfirm, Tag } from '@monorepo/ui'

import {
  getSystemListApi,
  maintenanceEndApi,
  removeSystemApi,
} from '@/api/sat-basic/System'
import eventbus from '@/utils/eventbus'

import AddOrEditSystem from './AddOrEditSystem.vue'
import MaintenanceDialog from './MaintenanceDialog.vue'

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)
const tableLoading = ref(false)

const getList = async () => {
  const { status, info } = await getSystemListApi()
  if (status) {
    xTable.value?.reloadData(info as any)
  }
}

const handleEdit = (row: any) => {
  eventbus.$emit('addOrEditSystem', row)
}

const openMaintenanceDialog = (row: any) => {
  eventbus.$emit('openMaintenanceDialog', row.id)
}

const deleteSystem = async (id: string) => {
  const { status } = await removeSystemApi(id)
  if (status) {
    ElMessage.success('删除成功')
    getList()
  }
}

const handleEndMaintenance = async (id: string) => {
  const { status } = await maintenanceEndApi(id)
  if (status) {
    ElMessage.success('结束维护成功')
    getList()
  }
}

onMounted(() => {
  getList()

  // 监听刷新列表事件
  eventbus.$on('refreshSystemList', () => {
    getList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('refreshSystemList')
})
</script>

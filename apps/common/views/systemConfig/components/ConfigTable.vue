<template>
  <div class="config-table" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      show-header-overflow
      ref="xTable"
      :height="height"
      :column-config="{ resizable: true }"
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      :row-config="{
        height: 80,
      }"
      align="center"
      show-overflow
    >
      <!-- <vxe-column type="seq" width="70" fixed="left" title="序号" /> -->
      <vxe-column field="name" title="系统名称" min-width="160" />
      <vxe-column title="系统状态" width="160">
        <template #default="{ row }">
          <div class="operate-btns">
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
      <vxe-column field="description" title="描述" min-width="240" />
      <vxe-column field="sysCode" title="系统代号" min-width="120" />
      <vxe-column field="pushTime" title="发布时间" min-width="160" />
      <vxe-column title="公用" width="120">
        <template #default="{ row }">
          <Tag effect="plain" :type="row.pubFlag === 1 ? 'primary' : 'success'">
            {{ row.pubFlag === 1 ? '公用' : '私有' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column title="操作" min-width="180">
        <template #default="{ row }">
          <div class="operate-btns">
            <Button
              link
              type="primary"
              @click="handleEdit(row)"
              v-auth="['添加或编辑系统', route]"
            >
              编辑
            </Button>
            <Popconfirm
              :title="`是否确认结束维护【${row.name}】？`"
              @confirm="handleEndMaintenance(row.id)"
              width="200"
              v-if="row.status === 1"
            >
              <template #reference>
                <Button link type="warning" v-auth="['系统维护', route]">
                  结束维护
                </Button>
              </template>
            </Popconfirm>
            <Button
              v-if="row.status !== 1 && hasAuth('系统维护', route)"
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
                <Button link type="danger" v-auth="['删除系统', route]">
                  删除
                </Button>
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

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Popconfirm, Tag } from '../../../../../packages/ui'
import { sleep } from '../../../../../utils'
import {
  assignListApi,
  getSystemListApi,
  maintenanceEndApi,
  removeSystemApi,
} from '../../../api/sat-basic/System'
import { hasAuth } from '../../../directive/vAuth'
import { useAppStore } from '../../../store'
import eventbus from '../../../utils/eventbus'
import AddOrEditSystem from './AddOrEditSystem.vue'
import MaintenanceDialog from './MaintenanceDialog.vue'

const xTable = ref<VxeTableInstance>()
const appStore = useAppStore()
const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)
const tableLoading = ref(false)
const route = useRoute()

const getList = async () => {
  const { status, info } = await getSystemListApi()
  if (status) {
    xTable.value?.reloadData(info as any)
  }
}

const updateAssignList = async () => {
  const { status, info } = await assignListApi()
  if (status) {
    appStore.setSystemList(info)

    const target = info.find((item) => item.id == appStore.systemId)
    if (!target) {
      ElMessage.info('当前系统已经被删除，即将跳转到系统选择页面')
      const env: Record<string, string> = (import.meta as any).env
      const centerUrl = env.PROD
        ? window.location.origin
        : env.VITE_AUTH_CENTER_URL
      await sleep(2000)
      window.location.href = centerUrl
    }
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
    updateAssignList()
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

<style scoped lang="scss">
.config-table {
  flex: 1;
  overflow: hidden;
}
.operate-btns {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
}
</style>

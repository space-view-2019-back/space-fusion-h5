<template>
  <Dialog v-model="isVisible" title="Tcp管理" :width="'60vw'">
    <vxe-table
      :data="tcpList"
      stripe
      empty-text="暂无数据..."
      border="none"
      show-overflow="tooltip"
      class="w-full"
      align="center"
    >
      <vxe-column type="seq" title="序号" align="center" width="50" />
      <vxe-column
        field="provider.name"
        title="运营商"
        align="center"
        min-width="80"
      />
      <vxe-column title="卫星名称" align="center" min-width="80">
        <template #default="{ row }">
          {{ row.tempSatellite.cnName }}
        </template>
      </vxe-column>
      <vxe-column title="类型" align="center" min-width="80">
        <template #default="{ row }">
          <Tag v-if="row.isServer">服务端</Tag>
          <Tag v-else type="success">客户端</Tag>
        </template>
      </vxe-column>
      <vxe-column title="使用类型" align="center" min-width="100">
        <template #default="{ row }">
          {{ typeOptions.find((item) => item.id === row.type)?.name || '' }}
        </template>
      </vxe-column>
      <vxe-column field="name" title="名称" align="center" min-width="120" />
      <vxe-column field="host" title="地址" align="center" min-width="100" />
      <vxe-column field="port" title="端口" align="center" min-width="80" />
      <vxe-column title="数据协议类型" align="center" min-width="100">
        <template #default="{ row }">
          {{
            dataTypeOptions.find((item) => item.id === row.dataType)?.name || ''
          }}
        </template>
      </vxe-column>
      <vxe-column title="传输状态" align="center" min-width="80">
        <template #default="{ row }">
          <div class="status" :class="{ close: !row.isReceive }"></div>
        </template>
      </vxe-column>
      <vxe-column title="连接状态" align="center" min-width="80">
        <template #default="{ row }">
          <div class="status" :class="{ close: !row.isConnect }"></div>
        </template>
      </vxe-column>
      <vxe-column title="屏蔽/放行" align="center" min-width="150">
        <template #default="{ row }">
          <Switch
            :model-value="!row.isDisable"
            active-text="放行"
            inactive-text="屏蔽"
            @change="onConnectSwitch($event, row.id)"
          />
        </template>
      </vxe-column>
    </vxe-table>
  </Dialog>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

import { Dialog, Switch, Tag } from '@monorepo/ui'

// TODO: 需要找到新项目中的 API
// import TcpServerModel from '@/api/...'

const isVisible = ref(false)
const tcpList = ref<any[]>([])
const satelliteId = ref<number | null>(null)
const timer = ref<any>(null)

const dataTypeOptions = [
  { id: 1, name: '直连' },
  { id: 3, name: '运营商协议' },
  { id: 4, name: '运营商协议-加密' },
]

const typeOptions = [
  { id: 1, name: '遥测帧接收' },
  { id: 2, name: '指令发送' },
  { id: 3, name: '实时数传接收' },
]

const getTcpList = async () => {
  // TODO: 实现 API 调用
  // const promise = await TcpServerModel.listTcpServer(satelliteId.value)
  // tcpList.value = promise.data.info
}

const showDialog = (satelliteIdParam: number) => {
  isVisible.value = true
  satelliteId.value = satelliteIdParam
  getTcpList()
  dataReceive()
}

const onConnectSwitch = async (
  newStatus: boolean | string | number,
  tcpId: number
) => {
  const status = Boolean(newStatus)
  if (status) {
    // 连接操作
    // await TcpServerModel.dataReceive(tcpId, true)
  } else {
    // 断开操作
    // await TcpServerModel.dataReceive(tcpId, false)
  }
  await getTcpList()
}

const dataReceive = () => {
  if (timer.value) {
    clearInterval(timer.value)
  }
  timer.value = setInterval(async () => {
    await getTcpList()
  }, 1500)
}

watch(
  () => isVisible.value,
  (newVal) => {
    if (!newVal) {
      if (timer.value) {
        clearInterval(timer.value)
      }
    }
  }
)

onBeforeUnmount(() => {
  if (timer.value) {
    clearInterval(timer.value)
  }
})

defineExpose({
  showDialog,
})
</script>

<style scoped lang="scss">
.status {
  margin: 0 auto;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #64da2a;

  &.close {
    background-color: #ff2727;
  }
}
</style>

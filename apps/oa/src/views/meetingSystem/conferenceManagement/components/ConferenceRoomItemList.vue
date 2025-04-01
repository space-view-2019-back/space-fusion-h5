<template>
  <Dialog
    v-model:visible="visible"
    width="80vw"
    :close-on-click-modal="false"
    title="选择会议室"
    style="margin-top: 10vh !important"
  >
    <SearchRoomBar />
    <div class="room-list">
      <ConferenceRoomItem
        v-for="item in roomList"
        :key="item.id"
        :roomDetails="item"
        showTimeSlots
      />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import ConferenceRoomItem from './ConferenceRoomItem.vue'
import SearchRoomBar from './SearchRoomBar.vue'

const visible = ref(false)
const roomList = ref([
  {
    id: 1,
    roomName: '第一会议室',
    capacity: 100,
    equipment: ['投影仪', '外网视频会议', '局域网电话', '无纸化会议'],
    ip: '12.35.457.112',
    location: '卫星大厦 3楼 315室，318室',
    manager: ['张鑫', '刘天'],
    approver: ['王小明'],
    cc: ['张三', '赵钱', '刘天'],
    serviceStaff: ['张三', '赵钱', '刘天'],
    status: true,
  },
  {
    id: 2,
    roomName: '第二会议室',
    capacity: 30,
    equipment: ['局域网电话', '无纸化会议'],
    ip: '12.35.457.113',
    location: '卫星大厦 3楼 316室',
    manager: ['张鑫', '刘天'],
    approver: ['王小明'],
    cc: ['张三', '赵钱', '刘天'],
    serviceStaff: ['张三', '赵钱', '刘天'],
    status: true,
  },
  {
    id: 3,
    roomName: '第三会议室',
    capacity: 30,
    equipment: ['局域网电话', '无纸化会议'],
    ip: '12.35.457.113',
    location: '卫星大厦 3楼 316室',
    manager: ['张鑫', '刘天'],
    approver: ['王小明'],
    cc: ['张三', '赵钱', '刘天'],
    serviceStaff: ['张三', '赵钱', '刘天'],
    status: true,
  },
  {
    id: 4,
    roomName: '第四会议室',
    capacity: 30,
    equipment: ['局域网电话', '无纸化会议'],
    ip: '12.35.457.113',
    location: '卫星大厦 3楼 316室',
    manager: ['张鑫', '刘天'],
    approver: ['王小明'],
    cc: ['张三', '赵钱', '刘天'],
    status: true,
  },
  // {
  //   id: 5,
  //   roomName: '第五会议室',
  //   capacity: 30,
  //   equipment: ['局域网电话', '无纸化会议'],
  //   ip: '12.35.457.113',
  //   location: '卫星大厦 3楼 316室',
  //   manager: ['张鑫', '刘天'],
  //   approver: ['王小明'],
  //   cc: ['张三', '赵钱', '刘天'],
  //   status: true,
  // },
])

const openConferenceRoomItemList = () => {
  visible.value = true
}

onMounted(() => {
  eventbus.$on('openConferenceRoomItemList', openConferenceRoomItemList)
})
onBeforeUnmount(() => {
  eventbus.$off('openConferenceRoomItemList')
})
</script>

<style lang="scss" scoped>
.room-list {
  max-height: calc(80vh - 120px);
  overflow-y: auto;
}
</style>

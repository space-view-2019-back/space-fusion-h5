<template>
  <SearchRoomBar />
  <ConferenceRoomItem
    meetingTitle="第一会议室"
    organizer="张鑫 刘天"
    host="王小明"
    participants="张三 赵钱 刘天"
    :equipment="['投影仪', '外网视频会议', '局域网电话', '无纸化会议']"
    :capacity="100"
    ip="12.35.457.112"
  />
</template>

<script setup lang="ts">
import ConferenceRoomItem from './ConferenceRoomItem.vue'
import SearchRoomBar from './SearchRoomBar.vue'
</script>

<template>
  <div class="flex h-full flex-col">
    <SearchConferenceBar />
    <ConferenceTable />
    <InitiateConference />
    <ConferenceRoomItemList />
  </div>
</template>

<script setup lang="ts">
import ConferenceRoomItemList from './components/ConferenceRoomItemList.vue'
import ConferenceTable from './components/ConferenceTable.vue'
import InitiateConference from './components/InitiateConference.vue'
import SearchConferenceBar from './components/SearchConferenceBar.vue'
</script>

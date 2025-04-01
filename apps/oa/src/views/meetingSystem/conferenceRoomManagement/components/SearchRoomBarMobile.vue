<template>
  <div class="search-room-bar-mobile">
    <div class="search-input-wrapper">
      <Input
        v-model="form.roomName"
        class="search-input"
        clearable
        placeholder="搜索会议室"
      >
        <template #prefix>
          <SvgIcon icon-class="搜索" size="16" />
        </template>
      </Input>
    </div>

    <div class="filter-section">
      <SelectV2
        v-model="form.roomType"
        class="filter-select"
        :options="options"
        multiple
        clearable
        collapse-tags
        placeholder="设备筛选"
      />

      <Button
        class="add-button"
        type="primary"
        @click="openAddOrUpdateConferenceRoom"
      >
        <SvgIcon icon-class="添加" size="16" />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { Button, Input, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const form = ref({
  roomName: '',
  roomType: '',
})

const options = ref([
  { label: '投影仪', value: '1' },
  { label: '白板', value: '2' },
  { label: '视频会议', value: '3' },
])

const openAddOrUpdateConferenceRoom = () => {
  eventbus.$emit('openAddOrUpdateConferenceRoom')
}
</script>

<style lang="scss" scoped>
.search-room-bar-mobile {
  padding: 12px;
  background-color: var(--fill-blank);
  border-bottom: 1px solid var(--border-color);

  .search-input-wrapper {
    margin-bottom: 12px;

    .search-input {
      width: 100%;

      :deep(.el-input__wrapper) {
        border-radius: 20px;
      }
    }
  }

  .filter-section {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .filter-select {
      flex: 1;
      margin-right: 12px;
    }

    .add-button {
      border-radius: 50%;
      width: 36px;
      height: 36px;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
</style>

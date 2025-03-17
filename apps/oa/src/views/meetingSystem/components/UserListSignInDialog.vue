<template>
  <div class="user-list-container h-full">
    <div class="user-list flex flex-wrap justify-between">
      <div v-for="user in 100" :key="user" class="user-item h-[40px]">
        <el-checkbox>
          <div class="user-info h-full">
            <div class="user-avatar mr-[10px] flex h-full items-center">
              <!-- <el-avatar :src="user.avatar" :size="32" /> -->
              <div class="user-avatar-img h-[32px] w-[32px] border"></div>
            </div>
          </div>
        </el-checkbox>
        <div class="flex h-full w-[60px] flex-wrap items-center">
          <div class="user-name w-full">
            <!-- {{ user.name }} -->
            {{ user }}
          </div>
          <div class="user-status cursor-pointer select-none">DING</div>
        </div>
      </div>
      <div class="user-item"></div>
      <div class="user-item"></div>
      <div class="user-item"></div>
      <div class="user-item"></div>
      <div class="user-item"></div>
      <div class="user-item"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface User {
  id: string
  name: string
  avatar: string
  selected: boolean
}

const userList = ref<User[]>([
  // Add your user data here
  {
    id: '1',
    name: '张三',
    avatar:
      'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    selected: false,
  },
])
</script>

<style scoped lang="scss">
.user-list {
  padding: 12px;
}

.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 130px;
  margin-right: 30px;
  margin-bottom: 20px;

  :deep(.el-checkbox) {
    height: 100%;

    .el-checkbox__label,
    .user-info {
      height: 100%;
    }
  }
}

.user-info {
  display: flex;
  gap: 8px;
  align-items: center;
}

.user-name {
  font-size: 14px;
}

.user-status {
  font-size: 12px;
  color: #409eff;
}
</style>

<template>
  <div class="system-select-container">
    <div class="system-select-content">
      <Tabs :model-value="selectSystemId" @tab-change="handleChange">
        <TabPane
          v-for="item in selectList"
          :key="item.id"
          :label="item.name"
          :name="item.id!"
          class="h-[32px]"
        />
      </Tabs>
    </div>
    <div class="system-select-refresh" v-auth="['刷新用户公共授权', route]">
      <div
        class="refresh-btn"
        role="button"
        tabindex="0"
        @click="handleRefresh"
        @keydown.enter="handleRefresh"
      >
        <Refresh class="refresh-btn__icon" />
        <span>刷新用户公共授权</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Refresh } from '@element-plus/icons-vue'

import { computed, PropType, watch } from 'vue'

import { useRoute } from 'vue-router'

import { TabPaneName } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'

import { TabPane, Tabs } from '@monorepo/ui'

import { SystemVo } from '../api/sat-basic/System'
import { refreshOnlineUserPermissionApi } from '../api/sat-basic/UserModel'
import { useAppStore } from '../store'

const route = useRoute()

const props = defineProps({
  selectList: {
    type: Array as PropType<SystemVo[]>,
    default: () => [],
  },
})

const appStore = useAppStore()

const selectSystemId = computed(() => appStore.selectSystemId)
const emit = defineEmits(['change'])

const handleChange = (value: TabPaneName) => {
  appStore.setSelectSystemId(value as string)
  emit('change', value as string)
}

const handleRefresh = () => {
  ElMessageBox.confirm('请确认是否刷新用户公共授权？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const { status } = await refreshOnlineUserPermissionApi()
    if (status) {
      ElMessage.success('刷新成功')
    }
  })
}

watch(
  () => props.selectList,
  () => {
    if (
      !appStore.selectSystemId ||
      props.selectList.findIndex(
        (item) => item.id === appStore.selectSystemId
      ) === -1
    ) {
      const firstSystem = props.selectList[0]
      if (firstSystem) {
        appStore.setSelectSystemId(firstSystem.id as string)
      }
    }
  }
)
</script>

<style scoped lang="scss">
.system-select-container {
  height: 40px;
  display: flex;
  width: 100%;
  padding: 0 8px;
  background-color: var(--fill-dark);
  border-top-left-radius: var(--tab-radius);
  border-top-right-radius: var(--tab-radius);

  .system-select-content {
    flex: 1;
  }

  .system-select-refresh {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    padding-left: 8px;
  }

  .refresh-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 28px;
    padding: 0 12px;
    font-size: var(--text-12);
    color: var(--text-primary);
    cursor: pointer;
    border: none;
    border-radius: 4px;
    background-color: var(--primary-color-9);
    white-space: nowrap;
    user-select: none;
    transition: background-color 0.2s;

    &__icon {
      width: 12px;
      height: 12px;
      flex-shrink: 0;
    }

    &:hover {
      filter: brightness(1.08);
    }

    &:active {
      filter: brightness(0.92);
    }
  }
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}
:deep(.el-tabs__item) {
  font-size: var(--text-14);
}

:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-tabs__content) {
  display: none;
}
</style>

<template>
  <div class="mb-8 py-6">
    <div
      class="relative ml-[6px] flex h-9 cursor-pointer flex-nowrap items-center"
      @click="visible = true"
    >
      <!-- <svg-icon icon-class="logo-mini2" size="32px" /> -->
      <div
        v-if="system?.svg"
        v-html="system.svg"
        class="current-system-logo"
      ></div>
      <div
        class="text-base font-bold whitespace-nowrap text-(--text-primary) transition-all duration-300"
        :class="{
          'w-0 overflow-hidden opacity-0': !isExpand,
          'ml-4 w-24': isExpand,
        }"
      >
        {{ system?.name }}
      </div>
    </div>

    <!-- 切换系统dialog -->
    <Dialog
      v-model:visible="visible"
      modal
      :show-close="false"
      width="240px"
      appendToBody
      modalClass="change-system-by-logo-dialog-mask"
    >
      <div class="leading-6 text-(--text-regular)">切换系统</div>
      <div
        class="group flex h-14 cursor-pointer items-center gap-3 rounded-md px-2 transition-all duration-300 hover:bg-(--fill-dark)"
        v-for="item in systemList"
        :key="item.id"
        @click="changeSystem(item)"
      >
        <div v-html="item.svg" class="system-logo"></div>

        <span class="text-(--text-primary)">{{ item.name }}</span>
      </div>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'

import { getToken } from '@monorepo/auth'
import { Dialog } from '@monorepo/ui'

import { assignListApi, SystemVo } from '@/api/sat-basic/System'
import { useAppStore } from '@/store'

defineProps({
  isExpand: {
    type: Boolean,
    default: false,
  },
})
const appStore = useAppStore()

const getSystemList = async () => {
  const { status, info } = await assignListApi()
  if (status) {
    const apps = info.map((item) => ({
      ...item,
      id: String(item.id),
    }))
    appStore.setSystemList(apps)
  }
}

onMounted(() => {
  getSystemList()
})

const systemList = computed(() => appStore.systemList)

const system = computed(
  () => appStore.systemList.find((item) => item.id === appStore.systemId)!
)

const visible = ref(false)

const changeSystem = async (app: SystemVo) => {
  if (app.id === appStore.systemId) {
    visible.value = false
    return
  }
  const systemUrl = app.url
  const systemId = app.id as string
  const token = getToken()!
  if (import.meta.env.DEV) {
    let href = ''
    if (app.sysCode === 'oa') {
      href = `${import.meta.env.VITE_OA_URL}/sf-oa/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'insight') {
      href = `${import.meta.env.VITE_INSIGHT_URL}/sf-insight/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'prod-plan') {
      href = `${import.meta.env.VITE_PLAN_MANAGE_URL}/sf-plan/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'sat') {
      href = `${import.meta.env.VITE_SAT_MANAGER_URL}/sf-sat-manager/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    }
    window.location.href = href
  } else {
    window.location.href = `${systemUrl}/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
  }
  visible.value = false
}
</script>
<style lang="scss" scoped>
:deep(.current-system-logo) {
  svg {
    width: 32px !important;
    height: 32px !important;
  }
}
</style>

<style lang="scss">
.change-system-by-logo-dialog-mask {
  .el-dialog {
    padding: 12px 24px !important;
    margin-top: 16px !important;
    margin-left: 64px !important;
    border: none !important;

    .el-dialog__header {
      display: none !important;
    }

    .el-dialog__body {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 0;

      .system-logo svg {
        width: 28px;
        height: 28px;
      }
    }

    .el-dialog__footer {
      display: none;
    }
  }
}
</style>

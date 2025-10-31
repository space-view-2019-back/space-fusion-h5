<template>
  <div class="logo-container">
    <div class="logo-content" @click="visible = true">
      <!-- <svg-icon icon-class="logo-mini2" size="32px" /> -->
      <div
        v-if="system?.svg"
        v-html="system.svg"
        class="current-system-logo"
      ></div>
      <div
        class="system-name"
        :class="{
          'hidden-name': !isExpand && !appStore.isMobile,
          'visible-name': isExpand || appStore.isMobile,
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
      <div class="change-ststem">切换系统</div>
      <div
        class="system-item"
        v-for="item in systemList"
        :key="item.id"
        @click="changeSystem(item)"
      >
        <div v-html="item.svg" class="system-logo"></div>

        <span class="system-item-name">{{ item.name }}</span>
      </div>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'

import { getToken } from '../../../../../packages/auth'
import { Dialog } from '../../../../../packages/ui'
import { assignListApi, SystemVo } from '../../../api/sat-basic/System'
import { useAppStore } from '../../../store'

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
    console.log(app.sysCode, 'app.sysCode')

    let href = ''
    if (app.sysCode === 'space-cloud-office-platform') {
      // href = `http://localhost:5173/sf-oa/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
      href = `${import.meta.env.VITE_OA_URL}/sf-oa/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'insight') {
      href = `${import.meta.env.VITE_INSIGHT_URL}/sf-insight/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'space-cloud-satellite') {
      href = `${import.meta.env.VITE_SAT_MANAGER_URL}/sf-sat/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'space-fusion-production-planning') {
      href = `${import.meta.env.VITE_PLAN_MANAGE_URL}/sf-plan/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'space-cloud-wfms') {
      href = `${import.meta.env.VITE_WORK_FLOW_URL}/sf-wfms/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'biz-ops') {
      href = `${import.meta.env.VITE_BIZ_OPS_URL}/biz-ops/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'quality-confirm') {
      href = `${import.meta.env.VITE_QUALITY_CONFIRM_URL}/sf-quality/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    }
    window.location.href = href
    console.log(href, 'href')
  } else {
    window.location.href =
      window.location.origin +
      `${systemUrl}/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
  }
  visible.value = false
}
</script>
<style lang="scss" scoped>
.logo-container {
  margin-bottom: 24px;
  padding: 12px 0;
}

.logo-content {
  position: relative;
  margin-left: 6px;
  display: flex;
  height: 36px;
  cursor: pointer;
  flex-wrap: nowrap;
  align-items: center;
}

.system-name {
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
  color: var(--text-primary);
  transition: all 0.3s;

  &.hidden-name {
    width: 0;
    overflow: hidden;
    opacity: 0;
  }

  &.visible-name {
    margin-left: 16px;
    width: 96px;
  }
}

.change-ststem {
  color: var(--text-regular);
}

.system-item {
  display: flex;
  height: 48px;
  cursor: pointer;
  align-items: center;
  gap: 12px;
  border-radius: 6px;
  padding: 0 8px;
  transition: all 0.3s;

  &:hover {
    background: var(--fill-light);
  }
}

.system-item-name {
  color: var(--text-primary);
}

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

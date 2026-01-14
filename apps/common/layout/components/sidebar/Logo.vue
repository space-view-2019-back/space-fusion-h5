<template>
  <div class="logo-container">
    <!-- 切换系统popover -->
    <Popover
      trigger="click"
      placement="bottom-start"
      width="280px"
      popper-class="change-system-by-logo-popover"
      :hide-after="0"
      :enterable="true"
    >
      <div class="change-system-content select-none" @click.stop>
        <div class="py-2 pl-4 text-sm font-bold text-(--text-primary)">
          产品列表
        </div>
        <div
          class="system-item"
          v-for="item in systemList"
          :key="item.id"
          @click="changeSystem(item)"
        >
          <div class="system-item-content">
            <div v-html="item.svg" class="system-icon"></div>
            <div class="system-info">
              <div
                class="overflow-hidden text-sm leading-[1.4] font-medium text-ellipsis whitespace-nowrap text-(--text-primary)"
              >
                {{ item.name }}
              </div>
              <div
                class="overflow-hidden text-xs leading-[1.3] text-ellipsis whitespace-nowrap text-(--text-regular)"
              >
                {{ item.description }}
              </div>
            </div>
          </div>
          <div class="system-actions">
            <span class="chevron">›</span>
          </div>
        </div>
      </div>
      <template #reference>
        <div class="logo-content">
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
      </template>
    </Popover>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted } from 'vue'

import { getToken } from '@monorepo/auth'
import { Popover } from '@monorepo/ui'

import { assignListApi, SystemVo } from '../../../api/sat-basic/System'
import { useAppStore } from '../../../store'

defineProps({
  isExpand: {
    type: Boolean,
    default: false,
  },
})
const appStore = useAppStore()

/**
 * 获取系统列表
 */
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

/**
 * 切换系统
 * @param app - 系统信息对象
 */
const changeSystem = async (app: SystemVo) => {
  // 如果点击的是当前系统，不处理
  if (app.id === appStore.systemId) {
    return
  }

  const systemUrl = app.url
  const systemId = app.id as string
  const token = getToken()!

  let href = ''

  if (import.meta.env.DEV) {
    // 开发环境：根据系统代码跳转到不同的子应用
    if (app.sysCode === 'space-cloud-office-platform') {
      href = `${import.meta.env.VITE_OA_URL}/sf-oa/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'insight') {
      href = `${import.meta.env.VITE_INSIGHT_URL}/sf-insight/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'space-fusion-satellite') {
      href = `${import.meta.env.VITE_SAT_MANAGER_URL}/sf-sat/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'space-fusion-production-planning') {
      href = `${import.meta.env.VITE_PLAN_MANAGE_URL}/sf-plan/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'space-cloud-wfms') {
      href = `${import.meta.env.VITE_WORK_FLOW_URL}/sf-wfms/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'space-fusion-biz-ops') {
      href = `${import.meta.env.VITE_BIZ_OPS_URL}/sf-biz-ops/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    } else if (app.sysCode === 'quality-confirm') {
      href = `${import.meta.env.VITE_QUALITY_CONFIRM_URL}/sf-quality/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
    }
  } else {
    // 生产环境：使用系统配置的 URL
    href =
      window.location.origin +
      `${systemUrl}/#/?token=${encodeURIComponent(token)}&systemId=${systemId}`
  }

  window.location.href = href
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

.change-system-content {
  display: flex;
  flex-direction: column;
  gap: 0;
  min-width: 260px;
}

.system-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  border-radius: 6px;
  padding: 8px 16px;
  margin: 2px 0;
  transition: all 0.3s ease;

  &:hover {
    background: var(--fill-light);
  }

  &.active {
    background: var(--fill-light);
    border: 1px solid var(--border-dark);
  }
}

.system-item-content {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
  min-width: 0;
}

.system-icon {
  --icon-size: 32px;

  flex-shrink: 0;
  width: var(--icon-size);
  height: var(--icon-size);
  display: flex;
  align-items: center;
  justify-content: center;

  :deep(svg) {
    width: var(--icon-size) !important;
    height: var(--icon-size) !important;
  }
}

.system-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.system-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  margin-left: 12px;
}

.pointer-icon {
  font-size: 16px;
  opacity: 0.6;
}

.chevron {
  font-size: 16px;
  color: var(--text-regular);
  opacity: 0.5;
}

:deep(.current-system-logo) {
  svg {
    width: 32px !important;
    height: 32px !important;
  }
}
</style>

<style lang="scss">
.change-system-by-logo-popover {
  padding: 8px !important;
  border: none !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}
</style>

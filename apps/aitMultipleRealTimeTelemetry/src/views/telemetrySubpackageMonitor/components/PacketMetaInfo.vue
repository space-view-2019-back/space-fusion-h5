<template>
  <div class="packet-meta-info-wrapper">
    <div
      class="table-header"
      :class="{ 'table-header--collapsed': isMetaCollapsed }"
    >
      <div class="gather-time-box">
        <span class="gather-time-label">采集时间</span>
        <span class="gather-time-value">{{ gatherTimeText || '--' }}</span>
      </div>
      <div class="satellite-tags">
        <button
          v-for="option in satelliteOptions"
          :key="option.value"
          type="button"
          class="satellite-tag"
          :class="{ active: selectedSatelliteKey === option.value }"
          @click="emit('satellite-change', option.value)"
        >
          {{ option.label }}
        </button>
      </div>

      <div
        role="button"
        tabindex="0"
        class="collapse-toggle-btn"
        @click="toggleMeta"
        @keydown.enter="toggleMeta"
        @keydown.space.prevent="toggleMeta"
      >
        <span class="collapse-toggle-text">
          {{ isMetaCollapsed ? '展开' : '折叠' }}
        </span>
        <ChevronDown
          :size="14"
          class="collapse-toggle-arrow"
          :class="{ 'collapse-toggle-arrow--collapsed': isMetaCollapsed }"
          aria-hidden="true"
        />
      </div>
    </div>
    <div
      class="meta-collapse-wrap"
      :class="{ 'meta-collapse-wrap--collapsed': isMetaCollapsed }"
    >
      <div class="packet-meta-info">
        <div
          class="meta-item"
          :class="{ 'meta-item--hidden': !isMetaContentVisible }"
          v-for="item in metaItems"
          :key="item.label"
        >
          <span class="meta-label">{{ item.label }}</span>
          <span class="meta-value">{{ item.value }}</span>
        </div>

        <div
          class="meta-item"
          :class="{ 'meta-item--hidden': !isMetaContentVisible }"
        >
          <span class="subpackage-data-label">分包数据</span>
          <span class="subpackage-data-value">{{ subpackageDataText }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'

import { computed, ref } from 'vue'

interface TmPkgHeadData {
  version?: number
  type?: number
  auxiliaryGuidFlag?: number
  applicationProcessDiscern?: string
  splitFlag?: number
  sequenceCount?: number
  packageLength?: number
  alertCount?: number
}

const props = withDefaults(
  defineProps<{
    gatherTimeText?: string
    satelliteOptions?: Array<{ value: string; label: string }>
    selectedSatelliteKey?: string
    tmPkgHead?: TmPkgHeadData | null
    tmPkgCode?: string
    tmPkgData?: string
  }>(),
  {
    gatherTimeText: '',
    satelliteOptions: () => [],
    selectedSatelliteKey: '',
    tmPkgHead: null,
    tmPkgCode: '',
    tmPkgData: '',
  }
)

const emit = defineEmits<{
  (e: 'satellite-change', key: string): void
}>()

const isMetaCollapsed = ref(false)
const isMetaContentVisible = ref(true)

const toggleMeta = () => {
  if (isMetaCollapsed.value) {
    isMetaCollapsed.value = false
    isMetaContentVisible.value = true
    return
  }

  isMetaContentVisible.value = false
  isMetaCollapsed.value = true
}

const metaItems = computed(() => [
  { label: '包代号', value: props.tmPkgCode || '--' },
  { label: '版本号', value: props.tmPkgHead?.version ?? '--' },
  { label: '源包序列计数', value: props.tmPkgHead?.sequenceCount ?? '--' },
  { label: '副导头标志', value: props.tmPkgHead?.auxiliaryGuidFlag ?? '--' },
  { label: '分段标志', value: props.tmPkgHead?.splitFlag ?? '--' },
  { label: '包长', value: props.tmPkgHead?.packageLength ?? '--' },
  {
    label: '包标识',
    value: props.tmPkgHead?.applicationProcessDiscern || '--',
  },
])

const subpackageDataText = computed(() => props.tmPkgData || '--')
</script>

<style scoped lang="scss">
.packet-meta-info-wrapper {
  display: flex;
  flex-direction: column;
}

.table-header {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  background: var(--tb-bg-page);
}

.table-header--collapsed {
  border-bottom: none;
}

.satellite-tags {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  overflow-x: auto;
  white-space: nowrap;
}

.gather-time-box {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid var(--border-dark);

  background: var(--fill-dark);
  white-space: nowrap;
}

.collapse-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 22px;
  padding: 0 10px;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: transparent;
  color: var(--text-regular);
  font-size: 12px;
  line-height: 20px;
  cursor: pointer;
  user-select: none;
  transition:
    transform 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  &:active {
    transform: scale(0.97);
    box-shadow: none;
  }

  &:focus-visible {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
  }
}

.collapse-toggle-text {
  font-size: 12px;
}

.collapse-toggle-arrow {
  display: inline-flex;
  animation: arrow-breath 1.6s ease-in-out infinite;
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.collapse-toggle-arrow--collapsed {
  transform: rotate(-180deg);
}

@keyframes arrow-breath {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.85;
  }
  50% {
    transform: translateY(1px);
    opacity: 1;
  }
}

.gather-time-label {
  color: var(--text-regular);
  font-size: 12px;
}

.gather-time-value {
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.satellite-tag {
  height: 24px;
  line-height: 22px;
  padding: 0 10px;
  border: 1px solid var(--border-dark);
  border-radius: 4px;
  min-width: 95px;
  background: transparent;
  color: var(--text-regular);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  &.active {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: var(--text-white);
  }
}

.packet-meta-info {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  padding: 4px 8px;
  border-top: 1px solid var(--border-dark);
  background: var(--fill-dark);
}

.meta-collapse-wrap {
  display: grid;
  grid-template-rows: 1fr;
  transition:
    grid-template-rows 0.24s ease,
    opacity 0.2s ease;
  opacity: 1;
}

.meta-collapse-wrap--collapsed {
  grid-template-rows: 0fr;
  opacity: 0.7;
}

.meta-collapse-wrap .packet-meta-info {
  overflow: hidden;
}

.meta-collapse-wrap--collapsed .packet-meta-info {
  padding-top: 0;
  padding-bottom: 0;
  border-width: 0;
  gap: 0;
}

.meta-item {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  background: var(--tb-bg-page);
}

.packet-meta-info > .meta-item:last-child {
  grid-column: 1 / -1;
}

.meta-item--hidden {
  opacity: 0;
  transform: translateY(-2px);
}

.meta-label {
  color: var(--text-regular);
  font-size: var(--text-12);
  white-space: nowrap;
}

.meta-value {
  color: var(--text-primary);
  font-size: var(--text-14);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.subpackage-data-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 8px 12px;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: var(--fill-dark);
}

.subpackage-data-label {
  color: var(--text-regular);
  font-size: var(--text-12);
  white-space: nowrap;
}

.subpackage-data-value {
  color: var(--text-primary);
  font-size: var(--text-14);
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-all;
  line-height: 1.4;
  flex: 1;
  min-width: 0;
}
</style>

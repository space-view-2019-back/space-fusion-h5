<template>
  <ConfirmPopup />
  <Dialog
    :visible="visible"
    :modal="true"
    :closable="true"
    @update:visible="updateVisible"
    class="custom-dialog"
    :class="[localIsScreen ? 'custom-dialog-full-screen' : '', customClass]"
    v-bind="$attrs"
  >
    <!-- 左侧Tab区域 -->
    <div class="left-container">
      <div class="left-tabs-header">{{ title }}</div>
      <div class="left-tabs-desc" v-show="description">{{ description }}</div>
      <div class="left-tabs">
        <div
          v-for="(tab, index) in tabs"
          :key="index"
          class="tab-item"
          :class="{ active: activeTabIndex === index }"
          @click="activeTabIndex = index"
        >
          <ScgIcon
            :icon-class="tab.icon"
            size="16"
            class="mr-2"
            :color="activeTabIndex === index ? '#e7eff9' : '#8e8e8e'"
          />
          {{ tab.label }}
        </div>
      </div>
      <Button
        v-if="showDelete"
        class="delete-btn"
        @click="confirmDel"
        label="删除"
      />
      <div class="left-tabs-footer">
        Powered by
        <span>Spaceview</span>
      </div>
    </div>

    <!-- 右侧内容区域 -->
    <div class="right-container">
      <div class="right-header">
        <Button text @click="toggleScreen" v-if="showFullScreen">
          <ScgIcon
            :icon-class="localIsScreen ? 'shrink' : 'expand'"
            size="16"
          />
        </Button>
        <Button text @click="closeDialog">
          <ScgIcon icon-class="close" size="16" />
        </Button>
      </div>
      <div class="right-content">
        <slot :name="currentTab?.name || 'default'"></slot>
      </div>
      <div class="right-footer">
        <Button @click="handleConfirm">确定</Button>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { Button, Dialog } from 'primevue'
import { useConfirm } from 'primevue/useconfirm'

import { computed, ref, watch } from 'vue'

import ScgIcon from '@/components/SvgIcon/index.vue'

interface TabItem {
  name: string
  label: string
  icon?: string
}

interface Props {
  visible: boolean
  title?: string
  description?: string
  customClass?: string
  tabs?: TabItem[]
  showDelete?: boolean
  showFullScreen?: boolean
  isFullScreen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '确认',
  description: '',
  customClass: '',
  showDelete: false,
  showFullScreen: false,
  isFullScreen: false,
  tabs: () => [
    {
      name: 'default',
      label: '确认条件',
      icon: 'file-circle',
    },
  ],
})

watch(
  () => props.visible,
  (val) => {
    if (val) {
      activeTabIndex.value = 0
    }
  }
)

const localIsScreen = ref(props.isFullScreen)

const emit = defineEmits([
  'update:visible',
  'update:isFullScreen',
  'confirm',
  'delete',
])

const closeDialog = () => {
  emit('update:visible', false)
}

const toggleScreen = () => {
  localIsScreen.value = !localIsScreen.value
  emit('update:isFullScreen', !props.isFullScreen)
}

const updateVisible = (visible: boolean) => {
  emit('update:visible', visible)
}

const activeTabIndex = ref<number>(0)

const currentTab = computed<TabItem | undefined>(
  () => props.tabs[activeTabIndex.value]
)

const handleConfirm = (): void => {
  if (currentTab.value) {
    emit('confirm', {
      tabName: currentTab.value.name,
      tabIndex: activeTabIndex.value,
    })
  }
}

const confirm = useConfirm()
const confirmDel = (event: any) => {
  confirm.require({
    target: event.currentTarget,
    message: '是否确认删除',
    icon: 'pi pi-info-circle',
    rejectProps: {
      label: '取消',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: '确定',
      severity: 'danger',
    },
    accept: () => {
      emit('delete')
    },
    reject: () => {},
  })
}
</script>

<style lang="scss">

.custom-dialog-full-screen.p-dialog {
  width: 100vw !important;
  height: 100vh !important;
  max-height: 100vh !important;

  .p-dialog-content {
    width: 100% !important;
    height: 100% !important;
  }
}
</style>

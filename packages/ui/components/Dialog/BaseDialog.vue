<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      :modal="true"
      :close-on-click-modal="false"
      :modal-class="getModalClass"
      :show-close="false"
      v-bind="$attrs"
      @close="close"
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
            <SvgIcon
              :icon-class="tab.icon"
              size="16"
              class="mr-2"
              :color="
                activeTabIndex === index
                  ? 'var(--icon-primary)'
                  : 'var(--icon-regular)'
              "
            />
            {{ tab.label }}
          </div>
        </div>
        <el-popconfirm
          v-if="showDelete"
          title="确认删除?"
          @confirm="confirmDel"
        >
          <template #reference>
            <el-button class="delete-btn" @click="confirmDel">删除</el-button>
          </template>
        </el-popconfirm>

        <div class="left-tabs-footer">
          Powered by
          <span>Spaceview</span>
        </div>
      </div>

      <!-- 右侧内容区域 -->
      <div class="right-container">
        <div class="right-header">
          <slot name="right-header"></slot>
          <el-button link @click="toggleScreen" v-if="showFullScreen">
            <SvgIcon
              :icon-class="localIsScreen ? 'shrink' : 'expand'"
              size="16"
            />
          </el-button>
          <el-button link @click="closeDialog" v-if="isShowRightClose">
            <SvgIcon icon-class="close" size="16" />
          </el-button>
        </div>
        <div class="right-content">
          <slot :name="currentTab?.name || 'default'"></slot>
        </div>

        <slot name="footer"></slot>
        <div class="right-footer" v-if="!$slots.footer">
          <el-button
            v-if="showCloseBtn"
            @click="closeBtn"
            :type="showCloseType"
          >
            {{ closeBtnText }}
          </el-button>
          <el-button
            @click="handleConfirm"
            :loading="submitLoading"
            v-if="showSubmitBtn"
          >
            {{ submitText }}
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { ElButton, ElDialog, ElMessageBox, ElPopconfirm } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

interface TabItem {
  name: string
  label: string
  icon?: string
  submitText?: string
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
  submitText?: string
  defaultTabIndex?: number
  isShowRightClose?: boolean
  submitLoading?: boolean
  showCloseBtn?: boolean
  showCloseType?: any
  closeBtnText?: string
  closeBtn?: () => void
  showSubmitBtn?: boolean
  closeConfirm?: boolean
}

const getModalClass = computed(() => {
  return [
    'custom-dialog',
    localIsScreen.value ? 'custom-dialog-full-screen' : '',
    props.customClass,
  ].join(' ')
})

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '确认',
  description: '',
  customClass: '',
  showDelete: false,
  showFullScreen: false,
  isFullScreen: false,
  submitText: '确定',
  defaultTabIndex: 0,
  isShowRightClose: true,
  submitLoading: false,
  tabs: () => [
    {
      name: 'default',
      label: '确认条件',
      icon: 'file-circle',
    },
  ],
  showCloseBtn: false,
  closeBtnText: '关闭',
  closeBtn: () => {},
  showSubmitBtn: true,
  closeConfirm: false,
})

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => {
    emit('update:visible', value)
  },
})

watch(
  () => props.visible,
  (val) => {
    if (val) {
      activeTabIndex.value = props.defaultTabIndex
    }
  }
)

const localIsScreen = ref(props.isFullScreen)
watch(
  () => props.isFullScreen,
  () => {
    localIsScreen.value = props.isFullScreen
  }
)

const emit = defineEmits([
  'update:visible',
  'update:isFullScreen',
  'confirm',
  'delete',
  'change-tab',
  'close',
])

const closeDialog = () => {
  if (props.closeConfirm) {
    ElMessageBox.confirm('确定关闭吗？').then(() => {
      dialogVisible.value = false
    })
  } else {
    dialogVisible.value = false
  }
}

const close = () => {
  emit('close')
}

const toggleScreen = () => {
  localIsScreen.value = !localIsScreen.value
  emit('update:isFullScreen', localIsScreen.value)
}

const activeTabIndex = ref<number>(0)

const currentTab = computed<TabItem | undefined>(
  () => props.tabs[activeTabIndex.value]
)

watch(
  () => activeTabIndex.value,
  (val) => {
    emit('change-tab', {
      tabName: currentTab.value?.name,
      tabIndex: val,
    })
  }
)
const handleConfirm = (): void => {
  if (currentTab.value) {
    emit('confirm', {
      tabName: currentTab.value.name,
      tabIndex: activeTabIndex.value,
    })
  }
}

const confirmDel = () => {
  emit('delete')
}
</script>

<style lang="scss">
.custom-dialog {
  .el-dialog {
    padding: 0 !important;
    margin-top: 10vh !important;
    overflow: hidden !important;
    border-radius: 12px !important;
    background-color: var(--bg-page) !important;
  }

  .el-dialog__header {
    display: none;
  }

  .el-dialog__body {
    display: flex;
    align-items: stretch;
    width: 100% !important;
    height: 80vh;
    padding: 0;
    margin: 0;

    @media screen and (width >= 768px) {
      width: 75vw;
    }

    @media screen and (width >= 1204px) {
      width: 1204px;
    }

    .left-container {
      display: flex;
      flex-direction: column;
      width: 330px;
      padding: 32px 16px 20px;
      background-color: var(--fill-base);

      .left-tabs-header {
        font-size: 26px;
        color: var(--text-primary);
      }

      .left-tabs-desc {
        margin-top: 4px;
        font-size: 14px;
        color: var(--text-placeholder);
      }

      .left-tabs {
        flex: 1;
        margin-top: 60px;
        overflow-y: auto;
        background-color: var(--fill-base);

        .tab-item {
          display: flex;
          align-items: center;
          height: 42px;
          padding: 0 16px;
          margin-bottom: 4px;
          color: var(--text-regular);
          cursor: pointer;
          border-radius: 6px;

          &:hover {
            background-color: rgba($color: var(--fill-dark), $alpha: 50%);
          }

          &.active {
            color: var(--text-primary);
            background-color: var(--fill-dark);
          }
        }
      }

      .delete-btn {
        margin: 16px 29px;

        font-size: 14px;
        color: var(--text-primary);
        background-color: var(--error-color);
        border: none;
        border-radius: 4px;
      }

      .left-tabs-footer {
        font-size: 12px;
        color: var(--text-placeholder);

        span {
          font-size: 14px;
        }
      }
    }

    .right-container {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 16px;
      background-color: var(--fill-dark);

      .right-header {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        height: 40px;

        .el-button {
          width: 32px;
          height: 32px;
          padding: 0;
          color: var(--text-primary);
          border-radius: 50%;

          &:hover {
            background-color: var(--fill-dark);
          }
        }
      }

      .right-content {
        flex: 1;
        overflow-y: auto;
      }

      .right-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        height: 40px;

        .el-button {
          width: 200px;
          height: 30px;
          margin-right: 48px;
          font-size: 14px;
          color: var(--text-primary);
          background-color: transparent;
          border-color: var(--border-dark);
          border-radius: 4px;

          &:hover {
            background-color: var(--fill-light) !important;
          }
        }
      }
    }
  }

  .el-dialog__footer {
    display: none;
  }
}

.custom-dialog-full-screen {
  .el-dialog {
    width: 100vw !important;
    height: 100vh !important;
    max-height: 100vh !important;
    margin: 0 !important;
  }

  .el-dialog__body {
    width: 100% !important;
    height: 100% !important;
  }
}
</style>

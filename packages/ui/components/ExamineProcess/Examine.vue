<template>
  <div>
    <div
      class="examine-actions-container"
      v-if="canApply || showEdit"
      :class="{
        'mobile-fixed-container': isMobile,
      }"
    >
      <Button
        size="small"
        class="clear-button"
        v-if="showRevoke && clearText"
        type="danger"
        @click="handleClear"
      >
        {{ clearText }}
      </Button>
      <div class="actions-container">
        <div v-if="processInfo.nodeId">
          <Button
            size="small"
            @click="handleReject"
            type="danger"
            v-if="agreeType != ProcessStatus.REJECTED || !agreeType"
          >
            拒绝
          </Button>
          <Button
            size="small"
            @click="handleApply"
            type="success"
            v-if="agreeType != ProcessStatus.COMPLETED || !agreeType"
          >
            同意
          </Button>
          <Button
            size="small"
            @click="handleApplyNode"
            type="primary"
            :disabled="!agreeType"
            :loading="loading"
            v-if="agreeType"
          >
            提交
          </Button>
        </div>

        <Button
          size="small"
          class="edit-button"
          @click="handleUpdate"
          type="primary"
          v-if="!isUpdate && showEdit && !isMobile && isShowUpdateBtn"
        >
          编辑
        </Button>
        <Button
          size="small"
          v-else-if="showEdit && !isMobile && isShowUpdateBtn"
          class="edit-button"
          @click="handleSave"
          type="success"
        >
          保存
        </Button>
      </div>
    </div>
    <div
      v-else-if="isMobile"
      :class="{
        'mobile-fixed-container': isMobile,
      }"
    >
      <Button
        size="small"
        class="close-button"
        @click="handleClose"
        v-if="showType != 'h5'"
      >
        关闭
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'

import Button from '../Button/index.vue'

const props = defineProps({
  processInfo: {
    type: Object,
    default: () => ({}),
    required: true,
  },

  isMobile: {
    type: Boolean,
    default: false,
    required: true,
  },

  user: {
    type: Object,
    default: () => ({}),
    required: true,
  },
  clearText: {
    type: String,
    default: '撤销',
  },
  showType: {
    type: String,
    default: '',
  },
  isShowUpdateBtn: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits([
  'clear',
  'visible',
  'applyNode',
  'save',
  'update',
  'changeAgreeType',
  'close',
])

const handleClear = () => {
  emit('clear')
}

// 流程状态
enum ProcessStatus {
  REVOKED = 0, // 撤销状态
  UN_START = 1, // 未开始
  IN_PROGRESS = 2, // 流程中
  REJECTED = 3, // 拒绝状态
  COMPLETED = 4, // 完成状态
}

// 编辑权限
const showEdit = computed(() => {
  // 判断是否是创建人
  if (props.processInfo.submitUser?.id == props.user.userInfo?.userId) {
    return true
  }
  return false
})

// 撤销按钮
const showRevoke = computed(() => {
  // 判断是否是创建人
  if (props.processInfo.submitUser?.id != props.user.userInfo?.userId) {
    return false
  }
  //   if (!oldForm.value) return
  if (props.processInfo?.submitUser) {
    return (
      // 不是撤销状态
      props.processInfo.processStatus != ProcessStatus.REVOKED &&
      // 不是拒绝状态
      props.processInfo.processStatus != ProcessStatus.REJECTED &&
      // 不是完成状态
      props.processInfo.processStatus != ProcessStatus.COMPLETED
    )
  }
  return false
})

// 是否可以审批
const canApply = computed(() => {
  if (showRevoke.value) {
    return true
  }
  if (!props.processInfo.processStatus) {
    return false
  }

  return (
    // 不是撤销状态
    props.processInfo.processStatus != ProcessStatus.REVOKED &&
    // 不是拒绝状态
    props.processInfo.processStatus != ProcessStatus.REJECTED &&
    // 不是完成状态
    props.processInfo.processStatus != ProcessStatus.COMPLETED
  )
})

// 是否拒绝
const agreeType = ref()
const examine = ref(false)
const handleReject = () => {
  agreeType.value = ProcessStatus.REJECTED
  emit('changeAgreeType', agreeType.value)
  examine.value = true
  setTimeout(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  }, 100)
}

const handleApply = () => {
  agreeType.value = ProcessStatus.COMPLETED
  emit('changeAgreeType', agreeType.value)
  examine.value = true
  // 滚动到审批进度
  setTimeout(() => {
    const scrollElement = document.querySelector('#examine')
    if (scrollElement) {
      scrollElement.scrollIntoView({ behavior: 'smooth' })
    }
  }, 100)
}

const isUpdate = ref(false)
const handleUpdate = () => {
  isUpdate.value = true
  emit('update')
}

const handleSave = () => {
  emit('save')
}

const handleApplyNode = () => {
  emit('applyNode', agreeType.value)
}

// 关闭弹窗
const handleClose = () => {
  emit('close')
}

const loading = ref(false)
</script>

<style scoped lang="scss">
.examine-actions-container {
  margin-top: 1rem;
  display: flex;
  width: 100%;
  gap: 0.5rem;
}

.mobile-fixed-container {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 9999999;
  background-color: var(--bg-page);
  padding: 8px;
}

.clear-button {
  margin-right: auto;
}

.actions-container {
  display: flex;
  flex: 1;
  justify-content: flex-end;
}

.edit-button {
  margin-left: 12px;
}

.close-button {
  margin-left: auto;
}
</style>

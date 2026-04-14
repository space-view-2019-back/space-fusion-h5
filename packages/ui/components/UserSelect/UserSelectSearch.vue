<template>
  <div
    class="user-select-input user"
    :class="[
      {
        leftBorder: leftBorderRadius,
        small: size === 'small',
        inputFull: inputFull,
        inputFullWidth: inputFullWidth,
        disabled: disabled,
      },
      className,
    ]"
    @click="showLeaderSelectFun"
  >
    <span
      v-if="searchForm.leader && searchForm.leader.length > 0"
      class="leader-tags"
    >
      <span v-for="(item, index) in searchForm.leader" :key="item.name">
        <Tag effect="plain" :type="item.type" size="small" v-if="Number(index) < maxTags">
          {{ item.name }}
        </Tag>
        <span v-if="index === maxTags">
          <Tag effect="plain" type="primary" size="small">
            +{{ searchForm.leader.length - maxTags }}
          </Tag>
        </span>
      </span>
    </span>
    <span
      v-else
      class="placeholder-text inline-block w-full"
      :class="{ small: size == 'small' }"
    >
      {{
        userDialogTitle && userDialogTitle.includes('请选择')
          ? userDialogTitle
          : '请选择' + userDialogTitle
      }}
    </span>

    <div class="cancel-icon" @click.stop="clearLeader" v-if="!disabled">
      <el-icon :size="8" class="cancel-svg"><Close /></el-icon>
    </div>

    <UserSelect
      v-bind="$attrs"
      v-model:visible="showLeaderSelect"
      :height="500"
      class="user-select-component"
      :options="options"
      :is-mobile="isMobile"
      :model-value="modelValue"
      :show-confirm="true"
      :user-dialog-title="userDialogTitle"
      :disabled="disabled"
      @confirm="handleLeaderConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { Close } from '@element-plus/icons-vue'

import { ref, watch } from 'vue'

import Tag from '../Tag/index.vue'
import UserSelect from './index.vue'

const emit = defineEmits(['update:modelValue', 'confirm'])

const props = withDefaults(
  defineProps<{
    modelValue: any // string | string[]
    options: any[] // 在职用户列表
    userDialogTitle?: string // 比如 项目经理
    inputFull?: boolean // 是否全宽
    inputFullWidth?: boolean // 是否全宽
    size?: 'small' | 'default'
    disabled?: boolean
    className?: string
    isMobile?: boolean
    maxTags?: number,
    // @ts-ignore
    Base: {
      // 在职 id 对应 name
      userNicknameMap: any
      // 包含离职 id 对应 name
      userListAllMap?: any
    }
    leftBorderRadius?: boolean // 配合 FormLabel 可设置为 false
  }>(),
  {
    modelValue: '',
    options: () => [],
    userDialogTitle: '',
    leftBorderRadius: true,
    size: 'default',
    inputFull: false,
    inputFullWidth: false,
    disabled: false,
    className: '',
    isMobile: false,
    maxTags: 2
  }
)

const showLeaderSelect = ref(false)
const showLeaderSelectFun = () => {
  if (props.disabled) return
  showLeaderSelect.value = true
}

const searchForm = ref<{
  leader: any
  dept: string
}>({
  leader: [],
  dept: '',
})

const clearLeader = () => {
  searchForm.value.leader = []

  if (Array.isArray(props.modelValue)) {
    emit('update:modelValue', [])
    emit('confirm', [])
  } else {
    emit('update:modelValue', '')
    emit('confirm', '')
  }
}

const handleLeaderConfirm = (value: string) => {
  searchForm.value.leader = getTagUserList(value)
  showLeaderSelect.value = false
  emit('update:modelValue', value)
  emit('confirm', value)
}

const getTagUserList = (ownerIds: any) => {
  if (Array.isArray(ownerIds)) {
    return ownerIds.map((id: string) => {
      // 在职
      if (props.Base.userNicknameMap[id]) {
        return {
          name: props.Base.userNicknameMap[id],
          type: 'primary',
          isOnLine: '1',
          id,
        }
      }

      //   包含离职
      if (props.Base.userListAllMap && props.Base.userListAllMap[id]) {
        return {
          name: props.Base.userListAllMap[id].nickname,
          type: 'warning',
          isOnLine: '2',
          id,
        }
      }
      return {
        name: '--',
        type: 'info',
        isOnLine: '0',
        id,
      }
    })
  }
  if (typeof ownerIds === 'string' && ownerIds.includes(']')) {
    return JSON.parse(ownerIds).map((id: string) => {
      // 在职
      if (props.Base.userNicknameMap[id]) {
        return {
          name: props.Base.userNicknameMap[id],
          type: 'primary',
          isOnLine: '1',
          id,
        }
      }

      // 包含离职
      if (props.Base.userListAllMap && props.Base.userListAllMap[id]) {
        return {
          name: props.Base.userListAllMap[id].nickname,
          type: 'warning',
          isOnLine: '2',
          id,
        }
      }
      return {
        name: '-',
        type: 'info',
        isOnLine: '0',
        id,
      }
    })
  }

  if (typeof ownerIds === 'string' && !ownerIds.includes('[')) {
    // 在职
    if (props.Base.userNicknameMap[ownerIds]) {
      return [
        {
          name: props.Base.userNicknameMap[ownerIds],
          type: 'primary',
          isOnLine: '1',
          id: ownerIds,
        },
      ]
    }

    // 包含离职
    if (props.Base.userListAllMap && props.Base.userListAllMap[ownerIds]) {
      return [
        {
          name: props.Base.userListAllMap[ownerIds].nickname,
          type: 'warning',
          isOnLine: '2',
          id: ownerIds,
        },
      ]
    }

    return [
      {
        name: '--',
        type: 'info',
        isOnLine: '0',
        id: ownerIds,
      },
    ]
  }

  return []
}

watch(
  [() => props.modelValue, () => props.Base.userNicknameMap],
  () => {
    if (props.modelValue) {
      searchForm.value.leader = getTagUserList(props.modelValue)
    }
  },
  {
    immediate: true,
    deep: true,
  }
)
</script>

<style scoped lang="scss">
.user-select-input {
  width: 180px;
  height: 32px;
  cursor: pointer;
  border: 1px solid var(--form-border);
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  padding: 0 6px;
  display: flex;
  align-items: center;

  &.small {
    height: 26px;
  }

  &.leftBorder {
    border-top-left-radius: 4px;
    border-bottom-left-radius: 4px;
  }

  &.inputFull {
    width: 100%;
  }

  &.disabled {
    background-color: var(--bg-page) !important;
  }

  &.inputFullWidth {
    width: 100%;
  }

  &.user {
    .cancel-icon {
      display: none;
    }

    &:hover {
      .cancel-icon {
        display: block;

        &:hover {
          :deep(svg) {
            color: var(--primary-color);
          }
        }
      }
    }
  }
}

.user-select-input {
  position: relative;
  background-color: var(--fill-base) !important;

  &.leader {
    cursor: pointer;
  }
}

.leader-tags {
  display: flex;
  align-items: center;
  gap: 0.5rem;

  & > span {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

.placeholder-text {
  color: var(--text-placeholder);
  font-size: 14px;

  &.small {
    font-size: 12px;
  }
}

.cancel-icon {
  position: absolute;
  top: 50%;
  right: 10px;
  cursor: pointer;
  transform: translateY(-50%);
}

.cancel-svg {
  transform: scale(1.3);
}

.user-select-component {
  width: 0;
}
</style>

<template>
  <div class="resource-item">
    <!-- 头部 -->
    <div class="resource-header">
      <svg-icon icon-class="resource" size="12px" color="var(--icon-primary)" />
      <EditableText
        :disabled="
          !!!hasAuth('新增或更新资源', route) || listItem.name === '页面访问'
        "
        :isTextarea="false"
        :modelValue="listItem.name"
        :id="listItem.id"
        field="name"
        class="resource-name-input"
        @save="updateName"
      >
        <template #default="{ text }">
          <div class="resource-name-text">
            {{ text }}
          </div>
        </template>
      </EditableText>
      <Popconfirm
        title="确认删除?"
        v-if="listItem.name !== '页面访问' && hasAuth('删除', route)"
        @confirm="delConfirm"
      >
        <template #reference>
          <Button link>
            <svg-icon icon-class="remove" size="18px" color="#ff7e78" />
          </Button>
        </template>
      </Popconfirm>
      <Button
        class="add-path-button"
        link
        @click="addPath"
        v-auth="['新增或更新资源', route]"
      >
        <svg-icon icon-class="plus" size="14px" color="var(--text-primary)" />
      </Button>
    </div>
    <!-- 内容 -->
    <div class="resource-content">
      <div
        v-for="(item, index) in listItem.path"
        :key="index"
        class="resource-path-item"
      >
        <div class="resource-path-content">
          <div class="resource-path-header">
            <svg-icon
              icon-class="satellite-related"
              size="12px"
              color="var(--icon-regular)"
            />
            <span class="resource-path-label">
              {{ pathDescMap[item] || '请选择' }}
            </span>
          </div>
          <Cascader
            class="resource-list-item-cascade"
            :disabled="!!!hasAuth('新增或更新资源', route)"
            :model-value="item"
            :options="apiList"
            :props="{
              value: 'path',
              label: 'path',
              children: 'detailList',
            }"
            :show-all-levels="false"
            filterable
            @change="changePath($event, index)"
          />
        </div>

        <Popconfirm title="确认删除?" @confirm="delConfirmItem(index)">
          <template #reference>
            <Button
              link
              v-auth="['删除', route]"
              class="menu-btn resource-delete-button"
            >
              <svg-icon icon-class="remove" size="18px" color="#ff7e78" />
            </Button>
          </template>
        </Popconfirm>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep } from 'lodash-es'

import { PropType } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  EditableText,
  Popconfirm,
} from '../../../../../packages/ui'
import {
  ApiListItem,
  TransformResource,
} from '../../../api/sat-basic/types/ResourceTypes'
import { hasAuth } from '../../../directive/vAuth'
import EventBus from '../../../utils/eventbus'

const emit = defineEmits(['changePath', 'removeModule'])

const props = defineProps({
  listItem: {
    type: Object as PropType<TransformResource>,
    default: () => {},
  },
  apiList: {
    type: Array as PropType<ApiListItem[]>,
    default: () => [],
  },
  pathDescMap: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
})

const route = useRoute()

const updateName = (value: string, id: string) => {
  const cloneListItem = cloneDeep(props.listItem)
  if (cloneListItem.name === value) return
  cloneListItem.name = value
  EventBus.$emit('updateResource', cloneListItem)
}

/**
 * 删除整个资源项
 */
const delConfirm = () => {
  EventBus.$emit('removeResource', props.listItem.id)
}

const changePath = (e: any, index: number) => {
  const findIndex = props.listItem.path.findIndex(
    (item) => item === e[e.length - 1]
  )
  if (findIndex !== -1) {
    ElMessage.warning(
      `该路径已存在，与第${findIndex + 1}个路径重复，请重新选择`
    )
    return
  }
  const cloneListItem = cloneDeep(props.listItem)
  cloneListItem.path[index] = e[e.length - 1]
  EventBus.$emit('updateResource', cloneListItem)
}

const addPath = () => {
  EventBus.$emit('addResourceItem', props.listItem.id)
}

/**
 * 删除API
 */
const delConfirmItem = async (index: number) => {
  const cloneListItem = cloneDeep(props.listItem)
  cloneListItem.path.splice(index, 1)
  EventBus.$emit('updateResource', cloneListItem)
}
</script>

<style lang="scss" scoped>
.resource-item {
  border-radius: 0.75rem;
  border: 1px solid transparent;
  background-color: var(--fill-blank);
  padding: 0.75rem;
}

.resource-header {
  margin-bottom: 1rem;
  display: flex;
  height: 1.5rem;
  align-items: center;
}

.resource-name-input {
  margin-right: auto;
  margin-left: 0.5rem;
  max-width: 10rem;
}

.resource-name-text {
  overflow: hidden;
  font-size: var(--text-14);
  line-height: 1.25rem;
  letter-spacing: 0.05em;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-primary);
}

.add-path-button {
  margin-left: 0.5rem;
}

.resource-content {
  max-height: 60vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.resource-path-item {
  display: flex;
  height: 58px;
  align-items: center;
  border-radius: 0.25rem;
  background-color: var(--fill-dark);
  padding: 0.5rem;
}

.resource-path-content {
  width: calc(100% - 32px);
}

.resource-path-header {
  display: flex;
  height: 1rem;
  align-items: center;
}

.resource-path-label {
  margin-left: 0.5rem;
  color: var(--text-regular);
}

.resource-delete-button {
  margin-left: auto;
}

.divide {
  box-shadow:
    0 4px 4px rgb(0 0 0 / 25%),
    0 -0.5px 0.7px #130d0d;
}

:deep(.resource-list-item-cascade) {
  width: auto !important;
  width: 100% !important;
  min-width: 96px;
  max-width: 100%;
  border: none !important;
  border-radius: 8px;

  .el-input {
    border: none !important;

    .el-input__wrapper {
      padding: 0 !important;
      box-shadow: unset !important;
    }
  }

  .el-input__inner {
    line-height: 12px;
    font-size: var(--text-12);
    color: var(--primary-color) !important;
  }

  .el-input__suffix {
    display: none;
  }
}

.menu-btn {
  height: 24px;
  padding: 2px !important;

  .svg-icon {
    color: var(--icon-regular);
  }

  &:hover .svg-icon {
    color: var(--fill-blank) !important;
  }
}
</style>

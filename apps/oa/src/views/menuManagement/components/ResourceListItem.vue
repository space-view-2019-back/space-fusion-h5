<template>
  <div
    class="rounded-xl border border-transparent bg-[#232227] p-3 hover:bg-[#1f1f1f]"
  >
    <!-- 头部 -->
    <div class="mb-2 flex h-6 items-center">
      <svg-icon icon-class="resource" size="12px" color="#e7eff9" />
      <EditableText
        :disabled="
          !!!hasAuth('新增或更新资源', useRoute()) ||
          listItem.name === '页面访问'
        "
        :isTextarea="false"
        :modelValue="listItem.name"
        :id="listItem.id"
        field="name"
        class="mr-auto ml-2 max-w-40"
        @save="updateName"
      >
        <template #default="{ text }">
          <div
            class="MiSans overflow-hidden text-sm tracking-wider text-ellipsis whitespace-nowrap text-[#e7eff9]"
          >
            {{ text }}
          </div>
        </template>
      </EditableText>
      <Popconfirm
        title="确认删除?"
        v-if="listItem.name !== '页面访问'"
        @confirm="delConfirm"
      >
        <template #reference>
          <Button link class="round-button" v-auth="['删除', useRoute()]">
            <svg-icon icon-class="remove" size="18px" color="#ff7e78" />
          </Button>
        </template>
      </Popconfirm>
      <Button
        class="round-button ml-2"
        @click="addPath"
        v-auth="['新增或更新资源', useRoute()]"
      >
        <svg-icon icon-class="plus" size="14px" color="#e7eff9" />
      </Button>
    </div>
    <!-- 内容 -->
    <div class="flex flex-col gap-2">
      <div
        v-for="(item, index) in listItem.path"
        :key="index"
        class="flex h-[58px] items-center rounded bg-[#1c1e23] p-2"
      >
        <div class="w-[calc(100%-32px)]">
          <div class="mb-2 flex h-4 items-center">
            <svg-icon
              icon-class="satellite-related"
              size="12px"
              color="#8e8e8e"
            />
            <span class="ml-2 text-[#8e8e8e]">
              {{ pathDescMap[item] || '请选择' }}
            </span>
          </div>
          <Cascader
            class="resource-list-item-cascade"
            :disabled="!!!hasAuth('新增或更新资源', useRoute())"
            :model-value="item"
            :options="apiList"
            :props="{
              value: 'path',
              label: 'path',
              children: 'detailList',
            }"
            :show-all-levels="false"
            @change="changePath($event, index)"
          />
        </div>

        <Popconfirm title="确认删除?" @confirm="delConfirmItem(index)">
          <template #reference>
            <Button
              link
              class="menu-btn ml-auto"
              v-auth="['新增或更新资源', useRoute()]"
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

import { computed, PropType } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Cascader, EditableText, Popconfirm } from '@monorepo/ui'
import { eventbus as EventBus } from '@monorepo/utils'

import {
  ApiListItem,
  TransformResource,
} from '@/api/sat-basic/types/ResourceTypes'
import { hasAuth } from '@/directive/vAuth'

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

const maxSecondCount = computed(() =>
  props.apiList
    .map((item) => item.detailList.length)
    .reduce((a, b) => Math.max(a, b), 0)
)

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
  const cloneListItem = cloneDeep(props.listItem)
  cloneListItem.path[index] = e[e.length - 1]
  console.log(cloneListItem)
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

/**
 * 右边或者下边可能被视口遮挡，只判断右和下的距离不小于628px和448px
 */
const showCascade = () => {
  const el = document.querySelector('.p-cascadeselect-overlay') as HTMLElement
  if (!el) return

  // 获取viewport的宽度和高度
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight

  // 获取元素的位置信息
  const rect = el.getBoundingClientRect()

  // 计算元素左边缘到视口右边的距离
  const distanceToRight = viewportWidth - rect.x
  // 计算元素上边缘到视口下边的距离
  const distanceToBottom = viewportHeight - rect.y

  // 如果右边距离小于618px，调整left值
  if (distanceToRight < 628) {
    el.style.left = `${viewportWidth - 628}px`
  }

  const height = maxSecondCount.value * 32 + 8 + 12
  // 如果下边距离小于height，调整top值
  if (distanceToBottom < height) {
    el.style.top = `${viewportHeight - height}px`
  }
}
</script>

<style lang="scss" scoped>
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
  background-color: rgba($color: #5bb1a6, $alpha: 10%);
  border: none !important;
  border-radius: 8px;

  .el-input {
    border: none !important;

    .el-input__wrapper {
      box-shadow: unset !important;
    }
  }

  .el-input__inner {
    line-height: 12px;
    color: #5bb1a6 !important;
  }

  .el-input__suffix {
    display: none;
  }
}

.menu-btn {
  height: 24px;
  padding: 2px !important;

  .svg-icon {
    color: #8e8e8e;
  }

  &:hover .svg-icon {
    color: #fff !important;
  }
}
</style>

<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="!isMobile"
      :isFullScreen="isMobile"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div
            class="text-xl font-bold text-(--text-primary)"
            v-auth="['新增分类', route]"
          >
            分类管理
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <!-- 移动端布局 -->
        <div v-if="isMobile" class="flex flex-col gap-[10px]">
          <Button size="small" @click="addEvent" class="w-full">
            <svg-icon icon-class="add" size="12" />
            <span class="ml-[4px]">新增分类</span>
          </Button>
          <div class="w-full">
            <Input
              v-model="searchText"
              placeholder="输入分类名称"
              size="small"
              clearable
              :prefix-icon="Search"
              @change="searchEvent"
              @keyup="searchEvent"
            />
          </div>
        </div>

        <!-- PC端布局 -->
        <div v-else class="flex items-center justify-between">
          <div class="flex items-center gap-[10px]">
            <Button size="small" @click="addEvent">
              <svg-icon icon-class="add" size="12" />
              <span class="ml-[4px]">新增分类</span>
            </Button>
            <div>
              <Input
                v-model="searchText"
                placeholder="输入分类名称"
                size="small"
                clearable
                :prefix-icon="Search"
                @change="searchEvent"
                @keyup="searchEvent"
              />
            </div>
          </div>
        </div>

        <div class="mt-[12px]">
          <vxe-table
            ref="xTableRef"
            show-overflow
            :height="isMobile ? height - 110 : height - 40"
            :data="list"
            border="none"
            align="center"
            :tree-config="{
              children: 'children',
              showLine: true,
            }"
            :row-config="{ keyField: 'id', isCurrent: true, isHover: true }"
            :edit-config="{ trigger: 'click', mode: 'row' }"
            :scroll-y="{ enabled: true }"
          >
            <vxe-column v-if="!isMobile" type="checkbox" width="60" />
            <vxe-column
              field="path"
              title="序号"
              tree-node
              align="left"
              :width="isMobile ? 80 : 150"
            />
            <vxe-column
              field="name"
              title="分类名称"
              :edit-render="{}"
              align="left"
            >
              <template #edit="{ row }">
                <el-input
                  ref="autoFocusRef"
                  v-model="row.name"
                  autofocus
                  @keyup.enter="cloneEdit(row)"
                  @blur="saveAddData(row)"
                  :disabled="!hasAuth('编辑分类', route)"
                />
              </template>
              <template #default="{ row }">
                <div class="text-(--text-primary)">
                  {{ row.name }}
                </div>
              </template>
            </vxe-column>

            <vxe-column title="操作" :width="isMobile ? 120 : 150">
              <template #default="{ row }">
                <div :class="isMobile ? 'flex gap-2' : 'flex gap-2'">
                  <Button
                    type="primary"
                    link
                    @click="insertEvent(row)"
                    v-if="row.id && row.level < 3"
                    v-auth="['新增分类', route]"
                    size="small"
                  >
                    插入
                  </Button>
                  <el-popconfirm
                    v-if="row.id"
                    :title="`是否确认删除${row.name}?`"
                    @confirm="remove(row)"
                    width="200"
                  >
                    <template #reference>
                      <Button
                        type="danger"
                        link
                        :loading="row.removeLoading"
                        v-auth="['删除分类', route]"
                        size="small"
                      >
                        删除
                      </Button>
                    </template>
                  </el-popconfirm>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { hasAuth } from '@common/directive/vAuth'
import { Search } from '@element-plus/icons-vue'
import { DictTypeEnum } from '@oa/api/exam/types'
import { useAppStore } from '@oa/store'
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { BaseDialog, Button, Input } from '@monorepo/ui'

import { useClassifyList } from '../hooks/classify'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)
const route = useRoute()
const appStore = useAppStore()
const isMobile = computed(() => appStore.isMobile)

const props = withDefaults(
  defineProps<{
    dictType: DictTypeEnum
    visible: boolean
  }>(),
  {
    dictType: DictTypeEnum.TRAINING_TYPE,
    visible: false,
  }
)

const {
  classifyList,
  searchText,
  treeConfig,
  rowConfig,
  cloneEdit,
  saveAddData,
  list,
  xTableRef,
  remove,
  addEvent,
  getList,
  rowDrop,
  searchEvent,
  autoFocusRef,
} = useClassifyList(props.dictType)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (props.visible) {
    getList()
    rowDrop()
  }
})
onMounted(() => {
  getList()
  rowDrop()
})

/**
 * 插入数据
 */
const insertEvent = async (row: any) => {
  if (!xTableRef.value) {
    console.warn('表格引用不存在')
    return
  }

  const data = {
    id: null,
    name: '',
    type: '',
    isShow: false,
    level: (row.level || 0) + 1,
    parentId: row.id,
    date: '',
    _id: Date.now(),
  }
  if (!row.children) {
    row.children = [data]
    nextTick(() => {
      xTableRef.value?.setTreeExpand(row, true)
    })
    setTimeout(() => {
      xTableRef.value?.setTreeExpand(row, true)
      xTableRef.value?.setEditRow(data)
      setTimeout(() => {
        autoFocusRef.value?.focus()
      }, 10)
    }, 100)
    return
  }
  row.children.push(data)
  xTableRef.value?.setTreeExpand(row, true)
  setTimeout(() => {
    xTableRef.value?.setEditRow(data)
    setTimeout(() => {
      autoFocusRef.value?.focus()
    }, 10)
  }, 100)
}

// 添加表格加载完成事件处理
const handleTableLoaded = () => {
  console.log('表格加载完成')
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;

    // 移动端样式优化
    @media (max-width: 768px) {
      padding: 16px 12px !important;
    }

    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  // 移动端表格样式优化
  @media (max-width: 768px) {
    .vxe-table {
      font-size: 12px;

      .vxe-cell {
        padding: 4px 8px !important;
      }
    }

    // 移动端按钮优化
    .vxe-column--tree-node {
      padding-left: 8px !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: transparent !important;
    .vxe-header--column {
      background-color: var(--bg-page) !important;
    }
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}

:deep(.vxe-table) {
  background-color: transparent !important;

  .vxe-header--row {
    background-color: transparent !important;
  }

  .vxe-table--border-line {
    border-color: transparent !important;
  }

  .vxe-table--render-wrapper {
    background-color: transparent !important;
    border-color: transparent !important;

    .vxe-table--body {
      background-color: transparent !important;
      border-color: transparent !important;
    }
  }
}
</style>

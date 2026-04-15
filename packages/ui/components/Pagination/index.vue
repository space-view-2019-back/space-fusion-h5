<template>
  <el-pagination
    v-model:current-page="currentPageValue"
    v-model:page-size="pageSizeValue"
    :page-sizes="pageSizes"
    :background="background"
    :disabled="disabled"
    :hide-on-single-page="hideOnSinglePage"
    :total="total"
    :layout="layout"
    :prev-text="prevText"
    :prev-icon="prevIcon"
    :next-text="nextText"
    :next-icon="nextIcon"
    :pager-count="pagerCount"
    :size="size"
    :default-page-size="defaultPageSize"
    :default-current-page="defaultCurrentPage"
    :max-page-count="maxPageCount"
    :teleported="teleported"
    :popper-class="popperClass"
    @size-change="onSizeChange"
    @change="onChange"
    @current-change="onCurrentChange"
    @prev-click="onPrevClick"
    @next-click="onNextClick"
  />
</template>

<script lang="ts" setup>
import type { Component } from 'vue'
import { computed } from 'vue'

import { ElPagination } from 'element-plus'

// 定义组件的props
interface PaginationProps {
  // 当前页数
  currentPage?: number
  // 每页显示条目个数
  pageSize?: number
  // 总条目数
  total?: number
  // 页码按钮的数量，当总页数超过该值时会折叠
  pagerCount?: number
  // 每页显示个数选择器的选项设置
  pageSizes?: number[]
  // 组件布局，子组件名用逗号分隔
  layout?: string
  // 是否为分页按钮添加背景色
  background?: boolean
  // 是否禁用
  disabled?: boolean
  // 只有一页时是否隐藏
  hideOnSinglePage?: boolean
  // 替代图标显示的上一页文字
  prevText?: string
  // 替代图标显示的下一页文字
  nextText?: string
  // 上一页的图标组件
  prevIcon?: string | Component
  // 下一页的图标组件
  nextIcon?: string | Component
  // 默认的每页显示条目数
  defaultPageSize?: number
  // 默认的当前页
  defaultCurrentPage?: number
  // 折叠后最多显示的页码按钮数
  maxPageCount?: number
  // 是否将弹窗内容插入至 body 元素
  teleported?: boolean
  // 弹出框的自定义类名
  popperClass?: string
  size?: 'large' | 'default' | 'small'
}

// 定义组件的emits
const emit = defineEmits<{
  // 页码改变时触发
  (e: 'current-change', page: number): void
  // pageSize 改变时触发
  (e: 'size-change', size: number): void
  // 用户点击上一页按钮改变当前页时触发
  (e: 'prev-click', page: number): void
  // 用户点击下一页按钮改变当前页时触发
  (e: 'next-click', page: number): void
  // 页码改变时触发
  (e: 'change', currentPage: number, pageSize: number): void
  // v-model双向绑定事件
  (e: 'update:current-page', page: number): void
  (e: 'update:page-size', size: number): void
}>()

// 定义props默认值
const props = withDefaults(defineProps<PaginationProps>(), {
  currentPage: 1,
  pageSize: 10,
  total: 0,
  pagerCount: 7,
  pageSizes: () => [10, 20, 30, 40, 50],
  layout: 'total, sizes, prev, pager, next, jumper',
  background: false,
  disabled: false,
  hideOnSinglePage: false,
  prevText: '',
  nextText: '',
  defaultPageSize: 10,
  defaultCurrentPage: 1,
  maxPageCount: 5,
  teleported: true,
  popperClass: '',
  size: 'default',
})

// 使用ref创建内部状态，用于v-model双向绑定
const currentPageValue = computed({
  get() {
    return props.currentPage
  },
  set(val: number) {
    emit('update:current-page', val)
  },
})
const pageSizeValue = computed({
  get() {
    return props.pageSize
  },
  set(val: number) {
    emit('update:page-size', val)
  },
})

const onSizeChange = (size: number) => {
  emit('size-change', size)
}

const onCurrentChange = (page: number) => {
  emit('current-change', page)
}

const onChange = (currentPage: number, pageSize: number) => {
  emit('change', currentPage, pageSize)
}

const onPrevClick = (page: number) => {
  emit('prev-click', page)
}

const onNextClick = (page: number) => {
  emit('next-click', page)
}
</script>

<style scoped>
/* 可以在这里添加自定义样式 */
</style>

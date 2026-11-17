<template>
  <div class="subject-outline" v-loading="loading">
    <div v-if="!loading && displayRoots.length === 0" class="subject-outline__empty">
      <p>还没有科目</p>
      <p class="subject-outline__empty-desc">
        点右上角「新增一级科目」，或用键盘搭建：Enter 同级 · Tab 缩进成下级
      </p>
      <Button type="primary" :icon="Plus" @click="addRoot">新增一级科目</Button>
    </div>

    <div v-else class="subject-outline__tree" ref="treeRef">
      <OutlineRow
        v-for="(node, idx) in displayRoots"
        :key="node._key"
        :node="node"
        :ordinal="idx + 1"
        :focused-key="focusKey"
        :saving-key="savingKey"
        :max-level="maxLevel"
        :config-type-options="configTypeOptions"
        @focus-row="onFocusRow"
        @toggle="toggleCollapse"
        @save-name="saveName"
        @change-type="changeType"
        @add-child="addChild"
        @remove="removeNode"
        @enter="addSiblingAfter"
        @indent="indent"
        @outdent="outdent"
        @move="moveAmongSiblings"
        @navigate="navigate"
        @backspace-empty="removeNode"
      />
    </div>

    <div class="subject-outline__hint">
      <span><kbd>Enter</kbd> 同级</span>
      <span><kbd>Ctrl</kbd>+<kbd>Enter</kbd> 下级</span>
      <span><kbd>Tab</kbd> 缩进</span>
      <span><kbd>Shift</kbd>+<kbd>Tab</kbd> 升格</span>
      <span><kbd>↑</kbd>/<kbd>↓</kbd> 焦点</span>
      <span><kbd>Alt</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> 排序</span>
      <span><kbd>Backspace</kbd> 空行删除</span>
      <span>拖 ⠿ 同级排序</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  BUDGET_CONFIG_MAX_LEVEL,
  ConfigTypeEnum,
} from '@bizOps/api/budgetConfig'
import { Plus } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { Button } from '@monorepo/ui'

import { useSubjectOutline } from '../hooks/useSubjectOutline'
import OutlineRow from './OutlineRow.vue'

const props = defineProps<{
  budgetTemplateId?: number | string | null
  searchText: string
}>()

const budgetTemplateIdRef = computed(() => props.budgetTemplateId)
const searchTextRef = computed(() => props.searchText)
const isSearching = computed(() => !!props.searchText?.trim())

const {
  loading,
  displayRoots,
  focusKey,
  savingKey,
  addRoot,
  addSiblingAfter,
  addChild,
  indent,
  outdent,
  moveAmongSiblings,
  reorderSiblingToIndex,
  removeNode,
  toggleCollapse,
  changeType,
  navigate,
  saveName,
} = useSubjectOutline(budgetTemplateIdRef, searchTextRef as any)

const onFocusRow = (key: string) => {
  focusKey.value = key
}

const maxLevel = BUDGET_CONFIG_MAX_LEVEL
const configTypeOptions = [
  { label: '常规', value: ConfigTypeEnum.NORMAL },
  { label: '小计', value: ConfigTypeEnum.SUBTOTAL },
  { label: '合计', value: ConfigTypeEnum.TOTAL },
  { label: '可输入', value: ConfigTypeEnum.INPUT },
  { label: '可新增', value: ConfigTypeEnum.ADD },
]

const treeRef = ref<HTMLElement>()
const sortableList: Sortable[] = []

const destroySortable = () => {
  while (sortableList.length) {
    sortableList.pop()?.destroy()
  }
}

const bindSortable = async () => {
  destroySortable()
  await nextTick()
  if (!treeRef.value || isSearching.value) return

  const bindList = (el: HTMLElement) => {
    // 只拖直接子级 .outline-block，避免嵌套互相干扰
    if (!el.querySelector(':scope > .outline-block')) return

    const sortable = Sortable.create(el, {
      group: { name: 'subject-outline', pull: false, put: false },
      handle: '.outline-row__handle',
      draggable: '.outline-block',
      animation: 160,
      fallbackOnBody: true,
      swapThreshold: 0.65,
      emptyInsertThreshold: 8,
      onEnd: (evt) => {
        const key = (evt.item as HTMLElement).dataset.outlineKey
        if (!key) return
        const oldIndex = evt.oldIndex ?? -1
        const newIndex = evt.newIndex ?? -1
        if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return
        // Sortable 已改 DOM；用数据层对齐一次，避免连调 move 打架
        reorderSiblingToIndex(key, newIndex)
      },
    })
    sortableList.push(sortable)
  }

  bindList(treeRef.value)
  treeRef.value.querySelectorAll('.outline-row__kids').forEach((kids) => {
    bindList(kids as HTMLElement)
  })
}

watch(
  [displayRoots, isSearching],
  () => {
    requestAnimationFrame(() => {
      bindSortable()
    })
  },
  { deep: true }
)

onMounted(() => {
  bindSortable()
})

onBeforeUnmount(() => {
  destroySortable()
})

defineExpose({
  addEvent: addRoot,
})
</script>

<style lang="scss" scoped>
.subject-outline {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  border-radius: 8px;
  background: var(--fill-base, #fff);
}

.subject-outline__tree {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 4px 0 8px;
}

.subject-outline__empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--text-primary);

  p {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
}

.subject-outline__empty-desc {
  max-width: 380px;
  margin-bottom: 4px !important;
  font-size: 13px !important;
  font-weight: 400 !important;
  line-height: 1.5;
  color: var(--text-secondary) !important;
  text-align: center;
}

.subject-outline__hint {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  padding: 8px 12px;
  border-top: 1px solid color-mix(in oklab, var(--text-primary) 8%, transparent);
  background: var(--fill-dark);
  color: var(--text-secondary);
  font-size: 12px;

  kbd {
    display: inline-block;
    padding: 0 5px;
    border: 1px solid color-mix(in oklab, var(--text-primary) 14%, transparent);
    border-radius: 3px;
    background: var(--fill-base, #fff);
    font-family: inherit;
    font-size: 11px;
    line-height: 18px;
  }
}
</style>

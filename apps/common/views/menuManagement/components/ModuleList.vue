<template>
  <div class="module-container">
    <div class="module-header">
      <span class="module-title">模块</span>
      <Button
        class="add-button"
        @click="addModule"
        link
        v-auth="['新增或更新模块', route]"
      >
        <svg-icon icon-class="plus" size="14px" color="var(--icon-primary)" />
      </Button>
    </div>
    <div class="module-list">
      <div
        v-for="item in moduleList"
        :key="item.id"
        :id="item.id"
        class="module-item"
        @click="handleClick(item)"
      >
        <SvgUpload
          class="module-icon"
          :icon="item.icon"
          :active="item.id === currentModuleId"
          :disabled="!!!hasAuth('新增或更新模块', route)"
          @select-icon="selectIcon($event, item.id)"
        />

        <div class="module-content">
          <div class="module-header-row">
            <!-- 拖动按钮 -->
            <Button
              class="move-button"
              link
              :class="{
                'filter-item': !hasAuth('排序', useRoute()),
              }"
            >
              <svg-icon
                icon-class="move"
                size="14px"
                :color="'var(--icon-regular)'"
              />
            </Button>

            <EditableText
              :disabled="!!!hasAuth('新增或更新模块', route)"
              :isTextarea="false"
              v-model="item.name"
              :id="item.id"
              field="name"
              class="module-name-input"
              @save="save"
            >
              <template #default="{ text }">
                <div
                  class="module-name-text"
                  :class="{
                    'module-name-text--active': item.id === currentModuleId,
                  }"
                >
                  {{ text }}
                </div>
              </template>
            </EditableText>
            <Tooltip
              :content="'布局方式：' + layoutLabelMaps[item.layoutType]"
              placement="top"
            >
              <Button
                link
                v-auth="['新增或更新菜单', route]"
                class="menu-btn"
                @click.stop="handleLayout(item)"
              >
                <svg-icon
                  :icon-class="item.layoutType == 0 ? 'folder' : 'tab'"
                  size="16px"
                  color="var(--icon-regular)"
                />
              </Button>
            </Tooltip>
            <Popconfirm title="确认删除?" @confirm="delConfirm(item)">
              <template #reference>
                <Button
                  link
                  v-auth="['删除', route]"
                  class="menu-btn"
                  @click.stop
                >
                  <svg-icon icon-class="remove" size="18px" color="#fa5279" />
                </Button>
              </template>
            </Popconfirm>
          </div>
          <EditableText
            :isTextarea="true"
            v-model="item.description"
            :disabled="!!!hasAuth('新增或更新模块', route)"
            :id="item.id"
            field="description"
            @save="save"
          >
            <template #default="{ text }">
              <div
                class="module-description"
                :class="{
                  'module-description--active': item.id === currentModuleId,
                }"
              >
                {{ text }}
              </div>
            </template>
          </EditableText>
        </div>
      </div>
      <div
        class="module-background"
        :style="{ top: `${currentModuleIndex * 112 + 8}px` }"
      >
        <div class="module-background-inner">
          <svg-icon
            icon-class="waterDropletArrow"
            class="module-arrow"
            size="22px"
            color="var(--fill-base)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Sortable from 'sortablejs'

import { computed, onBeforeUnmount, onMounted, PropType, ref } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '../../../../../packages/svgIcon'
import {
  Button,
  EditableText,
  Popconfirm,
  SvgUpload,
  Tooltip,
} from '../../../../../packages/ui'
import { DirItem } from '../../../api/sat-basic/types/ResourceTypes'
import { hasAuth } from '../../../directive/vAuth'
import eventbus from '../../../utils/eventbus'

const props = defineProps({
  currentModuleId: {
    type: String,
    default: '',
  },
  moduleList: {
    type: Array as PropType<DirItem[]>,
    default: () => [],
  },
})

const emit = defineEmits([
  'handleClick',
  'addModule',
  'removeModule',
  'updateModule',
  'changeSort',
])

const route = useRoute()

const layoutLabelMaps: any = {
  0: '一级菜单',
  1: 'Tab布局',
}

/**
 * 节点拖拽
 */
const sortable = ref<Sortable | null>(null)
const initSortable = () => {
  sortable.value = Sortable.create(
    document.querySelector('.module-list') as HTMLElement,
    {
      animation: 150,
      handle: '.move-button',
      filter: '.filter-item',
      onEnd: (e) => {
        console.log(e)
        // 1.位置没变化时，证明没有交换成功
        const { oldIndex, newIndex } = e
        if (oldIndex === newIndex && newIndex !== void 0) {
          return
        }
        let tarId = ''
        if (newIndex === props.moduleList.length) {
          tarId = props.moduleList[newIndex - 1].id
        } else {
          tarId = props.moduleList[newIndex!].id
        }
        const moveDown = e.oldIndex! < e.newIndex!
        const srcId = e.item.id
        emit('changeSort', { srcId, tarId, moveDown })
      },
    }
  )
}
onMounted(() => {
  initSortable()
  eventbus.$on('initSortableModule', initSortable)
})
onBeforeUnmount(() => {
  eventbus.$off('initSortableModule')
})

const currentModuleIndex = computed(() => {
  return props.moduleList.findIndex((item) => item.id === props.currentModuleId)
})

const handleLayout = (item: DirItem) => {
  item.layoutType = item.layoutType == 0 ? 1 : 0
  emit('updateModule', {
    id: item.id,
    field: 'layoutType',
    value: item.layoutType,
  })
}

const selectIcon = (svg: string, id: string) => {
  emit('updateModule', { id, field: 'icon', value: svg })
}

const save = (value: string, id: string, field?: string) => {
  emit('updateModule', { id, field, value })
}

const handleClick = (item: any) => {
  emit('handleClick', item.id)
}

const addModule = () => {
  emit('addModule')
}

const delConfirm = (item: any) => {
  emit('removeModule', item.id)
}
</script>

<style lang="scss" scoped>
.module-container {
  display: flex;
  width: 440px;
  flex-direction: column;
}

.module-header {
  margin-left: 0.75rem;
  margin-right: 0.75rem;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
  display: flex;
  height: 2.5rem;
  align-items: center;

  .module-title {
    font-size: var(--text-14);
    line-height: 1.5rem;
    color: var(--text-primary);
  }

  .add-button {
    margin-left: 0.5rem;
  }
}

.module-list {
  position: relative;
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  padding: 0.5rem;
}

.module-item {
  position: relative;
  z-index: 10;
  margin-right: 0.5rem;
  display: flex;
  height: 96px;
  flex: none;
  cursor: pointer;
  align-items: center;
  border-radius: 1rem;

  &:hover {
    background-color: var(--fill-base);
  }
}

.module-icon {
  margin-left: 1rem;
}

.module-content {
  display: flex;
  height: 4rem;
  flex: 1 1 0%;
  flex-direction: column;
  gap: 10px;
  padding-left: 1rem;
  padding-right: 1rem;
  color: var(--text-regular);
}

.module-header-row {
  display: flex;
  align-items: center;
}

.module-name-input {
  margin-right: auto;
  margin-left: 0.25rem;
  width: 50%;
}

.module-name-text {
  overflow: hidden;
  font-size: var(--text-12);
  line-height: 1.25rem;
  letter-spacing: 0.05em;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);

  &--active {
    color: var(--text-primary);
  }
}

.module-description {
  height: 2rem;
  flex: 1 1 0%;
  overflow: auto;
  font-size: var(--text-12);
  line-height: 1rem;
  color: var(--text-regular);

  &--active {
    color: var(--text-primary);
  }
}

.module-background {
  position: absolute;
  z-index: 1;
  margin-right: 0.5rem;
  display: flex;
  height: 96px;
  width: 416px;
  border-radius: 1rem;
  background-color: var(--fill-base);
  transition: all 0.3s;
}

.module-background-inner {
  position: relative;
  height: 100%;
  width: 100%;
}

.module-arrow {
  position: absolute;
  top: 50%;
  right: -14px;
  z-index: 10;
  transform: translateY(-50%);
}

.menu-btn {
  padding: 2px;
}
</style>

<template>
  <div class="flex w-[440px] flex-col">
    <div class="mx-3 my-2 flex h-10 items-center">
      <span class="text-base text-(--text-primary)">模块</span>
      <Button
        class="ml-2"
        @click="addModule"
        link
        v-auth="['新增或更新模块', route]"
      >
        <svg-icon icon-class="plus" size="14px" color="var(--icon-primary)" />
      </Button>
    </div>
    <div
      class="module-list relative flex flex-1 flex-col gap-[16px] overflow-y-auto p-2"
    >
      <div
        v-for="item in moduleList"
        :key="item.id"
        :id="item.id"
        class="relative z-10 mr-2 flex h-[96px] flex-none cursor-pointer items-center rounded-2xl hover:bg-(--fill-base)"
        @click="handleClick(item)"
      >
        <SvgUpload
          class="ml-4"
          :icon="item.icon"
          :active="item.id === currentModuleId"
          :disabled="!!!hasAuth('新增或更新模块', route)"
          @select-icon="selectIcon($event, item.id)"
        />

        <div
          class="flex h-16 flex-1 flex-col gap-[10px] px-4 text-(--text-regular)"
        >
          <div class="flex items-center">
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
                :color="
                  item.id === currentModuleId
                    ? 'var(--icon-primary)'
                    : 'var(--icon-regular)'
                "
              />
            </Button>

            <EditableText
              :disabled="!!!hasAuth('新增或更新模块', route)"
              :isTextarea="false"
              v-model="item.name"
              :id="item.id"
              field="name"
              class="mr-auto ml-1 w-1/2"
              @save="save"
            >
              <template #default="{ text }">
                <div
                  class="overflow-hidden text-sm tracking-wider text-ellipsis whitespace-nowrap"
                  :class="
                    item.id === currentModuleId
                      ? 'text-var(--text-primary)'
                      : 'text-var(--text-regular)'
                  "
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
                class="h-8 flex-1 overflow-auto text-xs"
                :class="
                  item.id === currentModuleId
                    ? 'text-var(--text-primary)'
                    : 'text-var(--text-regular)'
                "
              >
                {{ text }}
              </div>
            </template>
          </EditableText>
        </div>
      </div>
      <div
        class="absolute z-1 mr-2 flex h-[96px] w-[416px] rounded-2xl bg-(--fill-base) transition-all duration-300"
        :style="{ top: `${currentModuleIndex * 112 + 8}px` }"
      >
        <div class="relative h-full w-full">
          <svg-icon
            icon-class="waterDropletArrow"
            class="absolute top-1/2 -right-[14px] z-10 -translate-y-1/2"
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

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  EditableText,
  Popconfirm,
  SvgUpload,
  Tooltip,
} from '@monorepo/ui'

import { DirItem } from '@/api/sat-basic/types/ResourceTypes'
import { hasAuth } from '@/directive/vAuth'
import eventbus from '@/utils/eventbus'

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
.menu-btn {
  padding: 2px;
}
</style>

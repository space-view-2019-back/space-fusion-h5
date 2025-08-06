<template>
  <div
    class="-ml-2 flex w-[580px] flex-col gap-2 rounded-l-2xl bg-(--fill-base) p-2"
  >
    <div class="mx-3 flex h-10 items-center">
      <span class="text-base text-(--icon-primary)">菜单</span>
      <Button
        class="ml-2"
        @click="addMenu"
        link
        v-auth="['新增或更新菜单', route]"
      >
        <svg-icon icon-class="plus" size="14px" color="var(--text-primary)" />
      </Button>
    </div>
    <div class="menu-list flex flex-1 flex-col gap-4 overflow-y-auto p-2">
      <div
        v-for="item in menuList"
        :key="item.id"
        :id="item.id"
        class="flex flex-none cursor-pointer items-center rounded-2xl py-2 hover:bg-(--bg-page)"
        :class="{
          'bg-(--bg-page)': currentMemuId === item.id,
        }"
        @click="handleClick(item)"
      >
        <SvgUpload
          class="ml-4"
          :icon="item.icon"
          :active="item.id === currentMemuId"
          :disabled="!!!hasAuth('新增或更新菜单', route)"
          @select-icon="selectIcon($event, item.id!)"
        />
        <div class="flex flex-1 flex-col gap-[8px] px-4 text-(--icon-regular)">
          <div class="flex h-[22px] items-center gap-1">
            <!-- 菜单名 -->
            <EditableText
              :disabled="!!!hasAuth('新增或更新菜单', route)"
              :isTextarea="false"
              v-model="item.name"
              :id="item.id"
              field="name"
              class="max-w-28"
              @save="save"
            >
              <template #default="{ text }">
                <div
                  class="overflow-hidden tracking-wider text-ellipsis whitespace-nowrap"
                  :class="
                    item.id === currentMemuId
                      ? 'text-(--text-primary)'
                      : 'text-(--text-regular)'
                  "
                >
                  {{ text }}
                </div>
              </template>
            </EditableText>
            <!-- 地址 -->
            <EditableText
              :disabled="!!!hasAuth('新增或更新菜单', route)"
              v-model="item.path"
              :id="item.id"
              field="path"
              @save="save"
              class="max-w-48"
            >
              <template #default="{ text }">
                <div
                  class="inline-block overflow-hidden rounded-lg bg-(--primary-color-9) px-[6px] py-[2px] leading-[14px] tracking-wider text-ellipsis whitespace-nowrap text-(--primary-color)"
                >
                  {{ text }}
                </div>
              </template>
            </EditableText>
            <div
              class="ml-auto inline-flex flex-nowrap items-center justify-end gap-0.5"
            >
              <!-- 拖动按钮 -->
              <Tooltip content="拖动排序" placement="top">
                <Button
                  link
                  v-auth="['排序', route]"
                  class="menu-btn move-button"
                  :class="{
                    'filter-item': !hasAuth('排序', useRoute()),
                  }"
                >
                  <svg-icon icon-class="move" size="14px" />
                </Button>
              </Tooltip>
              <Tooltip
                :content="'布局方式：' + layoutLabelMaps[item.layoutType]"
                placement="top"
              >
                <Button
                  v-auth="['新增或更新菜单', route]"
                  link
                  class="menu-btn"
                  @click.stop="handleLayout(item)"
                >
                  <svg-icon
                    :icon-class="layoutTypeMaps[item.layoutType]"
                    size="16px"
                    color="var(--icon-regular)"
                  />
                </Button>
              </Tooltip>
              <Tooltip
                :content="'是否公用：' + (item.pubFlag ? '公用' : '非公用')"
                placement="top"
              >
                <Button
                  link
                  v-auth="['新增或更新菜单', route]"
                  class="menu-btn"
                  @click.stop="handlePubFlag(item)"
                >
                  <svg-icon
                    :icon-class="item.pubFlag ? 'unlock' : 'lock'"
                    size="16px"
                  />
                </Button>
              </Tooltip>
              <Tooltip
                :content="'菜单类型：' + funcTypeLabelMaps[item.funcType]"
                placement="top"
              >
                <Button
                  link
                  v-auth="['新增或更新菜单', route]"
                  class="menu-btn"
                  @click.stop="handlefuncType(item)"
                >
                  <svg-icon
                    :icon-class="funcTypeTypeMaps[item.funcType]"
                    size="16px"
                  />
                </Button>
              </Tooltip>
              <Tooltip
                :content="'与卫星相关性：' + relatedLabelMaps[item.relatedType]"
                placement="top"
              >
                <Button
                  link
                  v-auth="['新增或更新菜单', route]"
                  class="menu-btn"
                  @click.stop="handleRelatedSatellite(item)"
                >
                  <svg-icon
                    :icon-class="relatedTypeMaps[item.relatedType]"
                    size="16px"
                  />
                </Button>
              </Tooltip>
              <Tooltip
                :content="`当前状态：${item.status ? '启用' : '禁用'}`"
                placement="top"
              >
                <Button
                  link
                  v-auth="['新增或更新菜单', route]"
                  class="menu-btn"
                  @click.stop="handleStatus(item)"
                >
                  <svg-icon
                    :icon-class="item.status ? 'open' : 'close2'"
                    size="16px"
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
                    <svg-icon icon-class="remove" size="18px" color="#ff7e78" />
                  </Button>
                </template>
              </Popconfirm>
            </div>
          </div>
          <!-- 组件 -->
          <EditableText
            :disabled="!!!hasAuth('新增或更新菜单', route)"
            v-model="item.component"
            :id="item.id"
            field="component"
            @save="save"
          >
            <template #default="{ text }">
              <div
                class="inline-block overflow-hidden rounded-lg bg-(--primary-color-9) px-[6px] py-[2px] leading-[14px] tracking-wider text-ellipsis whitespace-nowrap text-(--primary-color)"
              >
                <span class="scale-90 text-(--primary-color)">{{ text }}</span>
              </div>
            </template>
          </EditableText>
          <EditableText
            :disabled="!!!hasAuth('新增或更新菜单', route)"
            :isTextarea="true"
            v-model="item.description"
            :id="item.id"
            field="description"
            @save="save"
          >
            <template #default="{ text }">
              <div
                class="h-8 flex-1 overflow-auto text-xs text-(--icon-regular)"
                :class="
                  item.id === currentMemuId
                    ? 'text-(--fill-blank)'
                    : 'text-(--icon-regular)'
                "
              >
                {{ text }}
              </div>
            </template>
          </EditableText>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Sortable from 'sortablejs'

import { nextTick, onBeforeUnmount, onMounted, PropType, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  EditableText,
  Popconfirm,
  SvgUpload,
  Tooltip,
} from '@monorepo/ui'

import { MenuItem } from '@/api/sat-basic/types/ResourceTypes'
import { hasAuth } from '@/directive/vAuth'
import eventbus from '@/utils/eventbus'

const emit = defineEmits([
  'handleClick',
  'removeMenu',
  'addMenu',
  'updateMenu',
  'changeSort',
])

const props = defineProps({
  currentMemuId: {
    type: String,
    default: '',
  },
  menuList: {
    type: Array as PropType<MenuItem[]>,
    default: () => [],
  },
})

watch(
  () => props.menuList,
  () => {
    nextTick(() => {
      initSortable()
    })
  }
)

const route = useRoute()

/**
 * 节点拖拽
 */
const sortable = ref<Sortable | null>(null)
const initSortable = () => {
  sortable.value = Sortable.create(
    document.querySelector('.menu-list') as HTMLElement,
    {
      animation: 150,
      handle: '.move-button',
      onEnd: (e) => {
        // 1.位置没变化时，证明没有交换成功
        const { oldIndex, newIndex } = e
        if (oldIndex === newIndex && newIndex !== void 0) {
          return
        }
        let tarId = ''
        if (newIndex === props.menuList.length) {
          tarId = props.menuList[newIndex - 1].id!
        } else {
          tarId = props.menuList[newIndex!].id!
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
  eventbus.$on('initSortableMenu', initSortable)
})
onBeforeUnmount(() => {
  eventbus.$off('initSortableMenu')
})

const selectIcon = (svg: string, id: string) => {
  console.log(svg, id)
  emit('updateMenu', { id, field: 'icon', value: svg })
}
const addMenu = () => {
  emit('addMenu')
}

const relatedTypeMaps = {
  0: 'forbid', // 未关联
  1: 'satellite-related', // 卫星
  2: 'sub-system', // 子系统
}

const relatedLabelMaps = {
  0: '未关联',
  1: '关联卫星',
  2: '分系统',
}

const funcTypeLabelMaps = {
  0: '常规菜单',
  1: '遥测参数菜单',
  2: '遥控指令菜单',
  3: 'AIS菜单',
}

const funcTypeTypeMaps = {
  0: 'normal',
  1: 'telemetry',
  2: 'display2',
  3: 'boat',
}

const layoutTypeMaps = {
  0: 'layout',
  1: 'link',
  2: 'menu',
}

const layoutLabelMaps = {
  0: '布局内',
  1: '外链',
  2: '定制布局',
}

const save = (value: string, id: string, field?: string) => {
  emit('updateMenu', { id, field, value })
}

const handleClick = (item: MenuItem) => {
  emit('handleClick', item.id)
}

const handleLayout = (item: MenuItem) => {
  item.layoutType = item.layoutType < 2 ? item.layoutType + 1 : 0
  emit('updateMenu', {
    id: item.id,
    field: 'layoutType',
    value: item.layoutType,
  })
}

const handlePubFlag = (item: MenuItem) => {
  item.pubFlag = !item.pubFlag
  emit('updateMenu', {
    id: item.id,
    field: 'pubFlag',
    value: item.pubFlag,
  })
}

const handlefuncType = (item: MenuItem) => {
  item.funcType = item.funcType < 3 ? item.funcType + 1 : 0
  emit('updateMenu', {
    id: item.id,
    field: 'funcType',
    value: item.funcType,
  })
}

const handleRelatedSatellite = (item: MenuItem) => {
  item.relatedType = item.relatedType < 2 ? item.relatedType + 1 : 0
  emit('updateMenu', {
    id: item.id,
    field: 'relatedTypeMaps',
    value: item.relatedType,
  })
}

const handleStatus = (item: MenuItem) => {
  item.status = !item.status
  emit('updateMenu', {
    id: item.id,
    field: 'status',
    value: item.status,
  })
}

const delConfirm = (item: MenuItem) => {
  emit('removeMenu', item.id)
}
</script>

<style lang="scss" scoped>
:deep(.round-button) {
  padding: 5px;
  background-color: var(--fill-base) !important;
  border: none !important;
  border-radius: 50%;

  &:hover {
    background-color: var(--fill-dark) !important;
  }
}

:deep(.move-button) {
  padding: 2px;
  background-color: transparent !important;
  border: none !important;

  &:hover {
    background-color: var(--fill-dark) !important;
  }
}

.menu-btn {
  padding: 2px;
  margin: 0 2px;

  .svg-icon {
    color: var(--icon-regular);
  }
}
</style>

<template>
  <div class="menu-container">
    <div class="menu-header">
      <span class="menu-title">菜单</span>
      <Button
        class="add-button"
        @click="addMenu"
        link
        v-auth="['新增或更新菜单', route]"
      >
        <svg-icon icon-class="plus" size="14px" color="var(--text-primary)" />
      </Button>
    </div>
    <div class="menu-list">
      <div
        v-for="item in menuList"
        :key="item.id"
        :id="item.id"
        class="menu-item"
        :class="{
          'menu-item--active': currentMemuId === item.id,
        }"
        @click="handleClick(item)"
      >
        <!-- <SvgUpload
          class="menu-icon"
          :icon="item.icon"
          :active="item.id === currentMemuId"
          :disabled="!!!hasAuth('新增或更新菜单', route)"
          @select-icon="selectIcon($event, item.id!)"
        /> -->
        <div class="menu-content">
          <div class="menu-info">
            <!-- 菜单名 -->
            <EditableText
              :disabled="!!!hasAuth('新增或更新菜单', route)"
              :isTextarea="false"
              v-model="item.name"
              :id="item.id"
              field="name"
              class="menu-name-input"
              @save="save"
            >
              <template #default="{ text }">
                <div
                  class="menu-name"
                  :class="{
                    'menu-name--active': item.id === currentMemuId,
                  }"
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
              class="menu-path-input"
            >
              <template #default="{ text }">
                <div class="menu-path">
                  {{ text }}
                </div>
              </template>
            </EditableText>
            <div class="menu-actions">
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
              <div class="menu-component">
                <span class="menu-component-text">{{ text }}</span>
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
                class="menu-description"
                :class="{
                  'menu-description--active': item.id === currentMemuId,
                }"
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

import { SvgIcon } from '../../../../../packages/svgIcon'
import {
  Button,
  EditableText,
  Popconfirm,
  SvgUpload,
  Tooltip,
} from '../../../../../packages/ui'
import { MenuItem } from '../../../api/sat-basic/types/ResourceTypes'
import { hasAuth } from '../../../directive/vAuth'
import eventbus from '../../../utils/eventbus'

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

const relatedTypeMaps: any = {
  0: 'forbid', // 未关联
  1: 'satellite-related', // 卫星
  2: 'sub-system', // 子系统
}

const relatedLabelMaps: any = {
  0: '未关联',
  1: '关联卫星',
  2: '分系统',
}

const funcTypeLabelMaps: any = {
  0: '常规菜单',
  1: '遥测参数菜单',
  2: '遥控指令菜单',
  3: 'AIS菜单',
}

const funcTypeTypeMaps: any = {
  0: 'normal',
  1: 'telemetry',
  2: 'display2',
  3: 'boat',
}

const layoutTypeMaps: any = {
  0: 'layout',
  1: 'link',
  2: 'menu',
}

const layoutLabelMaps: any = {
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
.menu-container {
  margin-left: -0.5rem;
  display: flex;
  width: 580px;
  flex-direction: column;
  gap: 0.5rem;
  border-top-left-radius: 1rem;
  border-bottom-left-radius: 1rem;
  background-color: var(--fill-base);
  padding: 0.5rem;
}

.menu-header {
  margin-left: 0.75rem;
  margin-right: 0.75rem;
  display: flex;
  height: 2.5rem;
  align-items: center;

  .menu-title {
    font-size: var(--text-14);
    line-height: 1.5rem;
    color: var(--icon-primary);
  }

  .add-button {
    margin-left: 0.5rem;
  }
}

.menu-list {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
  padding: 0.5rem;
}

.menu-item {
  display: flex;
  flex: none;
  cursor: pointer;
  align-items: center;
  border-radius: 1rem;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;

  &:hover {
    background-color: var(--bg-page);
  }

  &--active {
    background-color: var(--bg-page);
  }
}

.menu-icon {
  margin-left: 1rem;
}

.menu-content {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  gap: 8px;
  padding-left: 1rem;
  padding-right: 1rem;
  color: var(--icon-regular);
}

.menu-info {
  display: flex;
  height: 22px;
  align-items: center;
  gap: 0.25rem;
}

.menu-name-input {
  min-width: 7rem;
}

.menu-name {
  overflow: hidden;
  letter-spacing: 0.05em;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);

  &--active {
    color: var(--text-primary);
  }
}

.menu-path-input {
  max-width: 12rem;
}

.menu-path {
  display: inline-block;
  overflow: hidden;
  border-radius: 0.5rem;
  background-color: var(--primary-color-9);
  padding-left: 6px;
  padding-right: 6px;
  padding-top: 2px;
  padding-bottom: 2px;
  line-height: 14px;
  letter-spacing: 0.05em;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--primary-color);
}

.menu-actions {
  margin-left: auto;
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.125rem;
}

.menu-component {
  display: inline-block;
  overflow: hidden;
  border-radius: 0.5rem;
  background-color: var(--primary-color-9);
  padding-left: 6px;
  padding-right: 6px;
  padding-top: 2px;
  padding-bottom: 2px;
  line-height: 14px;
  letter-spacing: 0.05em;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--primary-color);

  .menu-component-text {
    transform: scale(0.9);
    color: var(--primary-color);
  }
}

.menu-description {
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

// 保持原有的样式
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

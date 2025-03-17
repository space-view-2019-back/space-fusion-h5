<template>
  <div class="flex w-[440px] flex-col">
    <div class="my-2 flex h-10 items-center">
      <span class="text-base text-[#8e8e8e]">模块</span>
      <Button
        class="round-button ml-2"
        @click="addModule"
        v-auth="['新增或更新模块', useRoute()]"
      >
        <svg-icon icon-class="plus" size="14px" color="#e7eff9" />
      </Button>
    </div>
    <div
      class="module-list relative flex flex-1 flex-col gap-[16px] overflow-y-auto p-2"
    >
      <div
        v-for="item in moduleList"
        :key="item.id"
        :id="item.id"
        class="relative z-10 mr-2 flex h-[96px] flex-none cursor-pointer items-center rounded-2xl hover:bg-[#1c1e23]"
        @click="handleClick(item)"
      >
        <SvgUpload
          class="ml-4"
          :icon="item.icon"
          :active="item.id === currentModuleId"
          :disabled="!!!hasAuth('新增或更新模块', useRoute())"
          @select-icon="selectIcon($event, item.id)"
        />

        <div class="flex h-16 flex-1 flex-col gap-[10px] px-4 text-[#8e8e8e]">
          <div class="flex items-center">
            <!-- 拖动按钮 -->
            <Button
              class="move-button"
              :class="{
                'filter-item': !hasAuth('排序', useRoute()),
              }"
            >
              <svg-icon
                icon-class="move"
                size="14px"
                :color="item.id === currentModuleId ? '#e7eff9' : '#8e8e8e'"
              />
            </Button>

            <EditableText
              :disabled="!!!hasAuth('新增或更新模块', useRoute())"
              :isTextarea="false"
              v-model="item.name"
              :id="item.id"
              field="name"
              class="mr-auto ml-1 w-1/2"
              @save="save"
            >
              <template #default="{ text }">
                <div
                  class="MiSansB overflow-hidden text-sm tracking-wider text-ellipsis whitespace-nowrap"
                  :class="
                    item.id === currentModuleId
                      ? 'text-[#e7eff9]'
                      : 'text-[#8e8e8e]'
                  "
                >
                  {{ text }}
                </div>
              </template>
            </EditableText>
            <Button
              text
              class="menu-btn"
              v-auth="['新增或更新模块', useRoute()]"
              @click="handleSystemType(item)"
              v-tooltip.top="
                item.systemType === SystemTypeEnum.SAT_MANGER
                  ? '运管系统'
                  : '数据平台'
              "
            >
              <svg-icon
                :icon-class="
                  item.systemType === SystemTypeEnum.SAT_MANGER ? 'tv' : 'boat'
                "
                :size="
                  item.systemType === SystemTypeEnum.SAT_MANGER
                    ? '14px'
                    : '18px'
                "
              />
            </Button>
            <Popconfirm title="确认删除?" @confirm="delConfirm(item)">
              <template #reference>
                <Button
                  link
                  class="menu-btn"
                  v-auth="['删除', useRoute()]"
                  v-tooltip.top="'删除模块'"
                  @click.stop
                >
                  <svg-icon icon-class="remove" size="18px" color="#ff7e78" />
                </Button>
              </template>
            </Popconfirm>
          </div>
          <EditableText
            :isTextarea="true"
            v-model="item.description"
            :disabled="!!!hasAuth('新增或更新模块', useRoute())"
            :id="item.id"
            field="description"
            @save="save"
          >
            <template #default="{ text }">
              <div
                class="MiSansB h-8 flex-1 overflow-auto text-xs"
                :class="
                  item.id === currentModuleId
                    ? 'text-[#e7eff9]'
                    : 'text-[#8e8e8e]'
                "
              >
                {{ text }}
              </div>
            </template>
          </EditableText>
        </div>
      </div>
      <div
        class="absolute z-1 mr-2 flex h-[96px] w-[416px] rounded-2xl bg-[#1c1e23] transition-all duration-300"
        :style="{ top: `${currentModuleIndex * 112 + 8}px` }"
      >
        <div class="relative h-full w-full">
          <svg-icon
            icon-class="waterDropletArrow"
            class="absolute top-1/2 -right-[14px] z-10 -translate-y-1/2"
            size="22px"
            color="#8e8e8e"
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
import { Button, EditableText, Popconfirm, SvgUpload } from '@monorepo/ui'
import { eventbus } from '@monorepo/utils'

import { DirItem, SystemTypeEnum } from '@/api/sat-basic/types/ResourceTypes'
import { hasAuth } from '@/directive/vAuth'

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

const handleSystemType = (item: DirItem) => {
  if (item.systemType === SystemTypeEnum.SAT_MANGER) {
    item.systemType = SystemTypeEnum.DATA_PLATFORM
  } else {
    item.systemType = SystemTypeEnum.SAT_MANGER
  }
  emit('updateModule', {
    id: item.id,
    field: 'systemType',
    value: item.systemType,
  })
}

const delConfirm = (item: any) => {
  emit('removeModule', item.id)
}
</script>

<style lang="scss" scoped>
:deep(.round-button) {
  padding: 5px;
  background-color: #1c1e23 !important;
  border: none !important;
  border-radius: 50%;

  &:hover {
    background-color: #39383d !important;
  }
}

:deep(.move-button) {
  padding: 2px;
  background-color: transparent !important;
  border: none !important;

  &:hover {
    background-color: #111 !important;
  }
}

.menu-btn {
  padding: 2px;

  .svg-icon {
    color: #8e8e8e;
  }

  &:hover .svg-icon {
    color: #fff !important;
  }
}
</style>

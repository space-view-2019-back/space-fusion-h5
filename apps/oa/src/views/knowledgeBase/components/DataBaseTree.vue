<template>
  <div
    class="flex h-full w-[240px] flex-col rounded-[12px]"
    ref="dataBaseTreeRef"
  >
    <div class="h-[48px] px-[4px] py-[12px] text-base">知识库列表</div>
    <TreeV2
      ref="treeRef"
      style="max-width: 600px"
      :data="dataBaseList"
      :props="treeProps"
      show-checkbox
      :item-size="40"
      :height="height - 48"
      :default-checked-keys="defaultCheckedKeys"
      @check="handleCheck"
    />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { TreeV2 } from '@monorepo/ui'

import { getChatAssistantDataset } from '@/api/reg-dataset'
import { useDataBaseStore } from '@/store/modules/DataBase'
import eventbus from '@/utils/eventbus'

interface Tree {
  id: string
  label: string
  children?: Tree[]
}

const props = defineProps({
  local: {
    type: String,
    default: '',
  },
  treeProps: {
    type: Object,
    default: () => ({
      value: 'id',
      label: 'name',
      children: 'children',
    }),
  },
})

const DataBaseStore = useDataBaseStore()

const dataBaseTreeRef = ref<HTMLElement>()

const { height } = useElementSize(dataBaseTreeRef)

const emit = defineEmits(['checkNodes', 'setCheckNodes'])

const dataBaseList = computed(() => {
  return DataBaseStore.availableDataBaseList
})

const treeRef = ref<any>()

const handleCheck = (node: Tree, info: any) => {
  emit('checkNodes', info.checkedNodes)
  if (props.local != 'server') {
    localStorage.setItem(
      'DataBaseTreeCheckedNodes',
      JSON.stringify(info.checkedNodes)
    )
  }
  // treeRef.value.setCheckedKeys([])
}

// 获取用户勾选知识库
const getChatAssistant = async () => {
  if (!DataBaseStore.chatId) {
    return setTimeout(() => {
      getChatAssistant()
    }, 1000)
  }
  const res: any = await getChatAssistantDataset(DataBaseStore.chatId)
  if (res.status) {
    const idsAll = dataBaseList.value.map((i) => i.id)
    const ids = res.info
      .map((item: any) => item.datasets.map((datasets: any) => datasets.id))
      .flat()
      .filter((i: string) => idsAll.includes(i))
    defaultCheckedKeys.value = ids

    emit(
      'setCheckNodes',
      ids.map((i: string) => ({ id: i }))
    )
  }
}

const defaultCheckedKeys = ref<string[]>([])
onMounted(() => {
  const data = localStorage.getItem('DataBaseTreeCheckedNodes')
  if (data && props.local != 'server') {
    defaultCheckedKeys.value = JSON.parse(data).map((item: any) => item.id)
    emit('checkNodes', JSON.parse(data))
  } else if (props.local == 'server') {
    getChatAssistant()
    eventbus.$on('tab-change', () => {
      getChatAssistant()
    })
  }
})

watch([() => dataBaseList.value], () => {
  const data = localStorage.getItem('DataBaseTreeCheckedNodes')
  if (!data && props.local != 'server') {
    // 全选
    defaultCheckedKeys.value = dataBaseList.value.map((item) => item.id)
    localStorage.setItem(
      'DataBaseTreeCheckedNodes',
      JSON.stringify(dataBaseList.value)
    )
    emit('checkNodes', dataBaseList.value)
  }
})

onBeforeUnmount(() => {
  eventbus.$off('updateDataBaseList')
})
</script>

<style scoped lang="scss">
:deep(.el-tree-node__content) {
  border-radius: 8px;
  &:hover {
    background-color: var(--fill-light) !important;
  }
}
:deep(.el-text) {
  color: var(--text-primary);
}
</style>

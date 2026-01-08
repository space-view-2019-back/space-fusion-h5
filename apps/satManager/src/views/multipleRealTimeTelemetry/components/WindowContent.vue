<template>
  <!-- 注册 VxeTooltip 组件供 VxeTable 使用 -->
  <VxeTooltip v-if="false" />

  <div class="flex h-full w-full flex-col p-4" ref="containerRef">
    <div
      class="flex h-[48px] w-full flex-nowrap items-center overflow-x-scroll rounded-tl-[8px] rounded-tr-[8px] border-b border-(--border-dark) bg-(--bg-page) px-[10px] pt-[10px]"
    >
      <Checkbox
        v-model="checkAll"
        label="全选"
        size="large"
        v-if="selectedSatelliteList.length"
        @change="changeAll"
      />

      <CheckboxGroup
        v-model="checkedSatellite"
        class="checkbox-group-wrapper flex w-full flex-nowrap overflow-x-scroll px-[20px]"
      >
        <Checkbox
          v-for="value in appStore.satelliteMultiSelectList"
          :key="value.id"
          :label="value.cnName"
          :value="value.id"
        >
          {{ value.cnName }}
        </Checkbox>
      </CheckboxGroup>
    </div>

    <div class="select-none">
      <el-table-v2
        ref="TableRef"
        :columns="columns"
        :data="tableData"
        :estimated-row-height="40"
        :width="_width"
        :height="_height - 60"
        fixed
        @scroll="scrollChange"
      />
    </div>
  </div>
</template>

<script setup lang="tsx">
import {
  onWSAitMessageOBJ,
  ParamGroupRes,
} from '@common/api/sat-basic/types/ParamTypes'
import Bus from '@satManager/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTooltip } from 'vxe-pc-ui'
import 'vxe-pc-ui/lib/style.css'
import 'vxe-table/lib/style.css'

import { computed, h, onMounted, ref, watch } from 'vue'

import { ElTooltip } from 'element-plus'

import { Checkbox, CheckboxGroup } from '@monorepo/ui'

import { useAppStore } from '@/store'
import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

import FlashText from '../../telemetry/realTimeTelemetry/components/FlashText.vue'
import { useTableSocket } from '../hooks/table'

const appStore = useAppStore()

const props = defineProps<{
  win: any
}>()

const AITStore = multipleRealTimeTelemetryStore()

const containerRef = ref<HTMLElement>()
const { height, width } = useElementSize(containerRef)

const _height = ref(0)
const _width = ref(0)
watch(
  [() => height.value, () => width.value],
  debounce(() => {
    _height.value = height.value
    _width.value = width.value
  }, 20)
)

const TableRef = ref<any>(null)

const { checkedSatellite, checkedSatelliteList } = useTableSocket()

const selectedSatelliteList = computed(() => {
  if (!currentPack.value) {
    return []
  }

  const ids = Object.keys(currentPack.value.pkgId)
  // 去除没有包的卫星
  return appStore.satelliteMultiSelectList.filter((i) => ids.includes(i.id))
})

const packId = ref<string[]>([])
// 卫星 包映射
const satelliteToPackId = ref<{ [key: string]: string }>({})
const addSubscribedPackages = (satelliteId: string[]) => {
  satelliteId.forEach((item) => {
    const _pkgId =
      AITStore.selectedPackages.find((e) => e.pkgCode == props.win.value)
        ?.pkgId[item] || ''

    packId.value.push(_pkgId)
    try {
      satelliteToPackId.value[item] = _pkgId
    } catch (error) {
      console.log(error)
    }

    if (
      AITStore.subscribedPackages[item] &&
      Array.isArray(AITStore.subscribedPackages[item])
    ) {
      if (_pkgId) {
        if (!AITStore.subscribedPackages[item].includes(_pkgId)) {
          AITStore.subscribedPackages[item].push(_pkgId)
        }
      } else {
        console.error('未找到包Id', {
          satelliteId: item,
          pkgCode: props.win.value,
        })
      }
    } else {
      if (_pkgId) {
        AITStore.subscribedPackages[item] = [_pkgId]
      } else {
        console.error('未找到包Id', {
          satelliteId: item,
          pkgCode: props.win.value,
        })
      }
    }
  })
}

// 删除
const deleteSubscribedPackages = (deletedSatelliteId: string[]) => {
  deletedSatelliteId.forEach((item) => {
    const _pkgId =
      AITStore.selectedPackages.find((e) => e.pkgCode == props.win.value)
        ?.pkgId[item] || ''

    packId.value = packId.value.filter((i) => i != _pkgId)

    if (
      AITStore.subscribedPackages[item] &&
      Array.isArray(AITStore.subscribedPackages[item])
    ) {
      if (_pkgId) {
        if (AITStore.subscribedPackages[item].includes(_pkgId)) {
          AITStore.subscribedPackages[item] = AITStore.subscribedPackages[
            item
          ].filter((i) => i != _pkgId)
        }
      } else {
        console.error('未找到包Id', {
          satelliteId: item,
          pkgCode: props.win.value,
        })
      }
    }
  })
}

const isFirst = ref(true)
watch(
  [() => appStore.satelliteMultiSelectList],
  () => {
    if (isFirst.value) {
      setTimeout(() => {
        checkAll.value = true
        changeAll()
      }, 200)
    }
  },
  {
    immediate: true,
  }
)

watch([() => checkedSatellite.value], (newVal, oldVal) => {
  const _newVal = newVal.flat()
  const _oldVal = oldVal.flat()

  // 判断是新增
  if (_newVal.length > _oldVal.length) {
    // 新增
    const newSatelliteId = _newVal.filter((item) => !_oldVal.includes(item))
    addSubscribedPackages(newSatelliteId)
  } else {
    // 删除
    const deletedSatelliteId = _oldVal.filter((item) => !_newVal.includes(item))
    deleteSubscribedPackages(deletedSatelliteId)
  }

  console.log('监听时间')

  Bus.$emit('changeSubscribedPackages')
})

const dataMap = ref<{
  [key: string]: {
    paramValue: string | number
    rawValue: string | number
  }
}>({})

const checkAll = ref(false)
const changeAll = () => {
  // checkAll.value =
  if (checkAll.value) {
    checkedSatellite.value = appStore.satelliteMultiSelectList.map((i) => i.id)
  } else {
    checkedSatellite.value = []
  }
}

watch([() => checkedSatelliteList.value], (newData, oldData) => {
  tableData.value.forEach((i) => {
    Object.values(i.paramIdMap).forEach((valKey) => {
      dataMap.value[valKey] = {
        paramValue: '-',
        rawValue: '',
      }
    })
  })
})

const columns = computed(() => {
  const columns = []

  columns.push({
    key: 'column-n-1',
    width: 80,
    title: '序号',
    class: 'param-name-column',
    cellRenderer: ({ rowIndex }: { rowIndex: number }) => `${rowIndex + 1}`,
    align: 'center',
  })

  columns.push({
    key: 'code',
    width: 80,
    title: '参数代号',
    class: 'param-name-column',
    dataKey: 'code',
    cellRenderer: ({ rowData }: { rowData: any }) => rowData.pc || '-',
    align: 'center',
  })

  columns.push({
    key: 'name',
    width: 150,
    title: '参数名',
    dataKey: 'name',
    class: 'param-name-column',
    align: 'center',
    cellRenderer: ({ rowData }: { rowData: any }) => {
      const text = rowData.pn || '-'

      if (text.length < 10) {
        return text
      }

      return h(
        ElTooltip,
        {
          content: text,
          placement: 'top',
          effect: 'dark',
        },
        {
          default: () => h('div', { class: 'param-name-column' }, text),
        }
      )
    },
  })

  checkedSatelliteList.value.forEach((item) => {
    columns.push({
      key: `satelliteId_${item.id}`,
      width: 160,
      title: item.cnName,
      dataKey: `satelliteId_${item.id}`,
      class: 'param-name-column',
      align: 'center',
      // 自定义表头：上面显示卫星名称，下面显示时间
      headerCellRenderer: () => {
        // 获取当前时间，格式化为 YYYY-MM-DD HH:mm:ss

        console.log(MSGMap.value, 'MSGMap.value')
        console.log(satelliteToPackId.value, 'satelliteToPackId.value')
        console.log(item.id, 'item.id')
        console.log(item.cnName, 'item.cnName')

        let time = '-'
        try {
          if (MSGMap.value[satelliteToPackId.value[item.id]]) {
            time = MSGMap.value[satelliteToPackId.value[item.id]].obj.satelliteTime
          }
        } catch (error) {
          console.log(error)
        }
        return h(
          'div',
          {
            class: 'satellite-header-wrapper',
          },
          [
            h('div', { class: 'satellite-name' }, item.cnName),
            h('div', { class: 'satellite-time' }, time),
          ]
        )
      },

      cellRenderer: ({ rowData }: { rowData: any }) => {
        const key = rowData.paramIdMap[item.id]
        let data: any = ''

        try {
          if (MSGMap.value[satelliteToPackId.value[item.id]]) {
            data = MSGMap.value[satelliteToPackId.value[item.id]].dataMap[key]
          }
        } catch (error) {
          console.log(error)
        }

        let value = '-'
        if (data) {
          if (data.rawValue) {
            value = `${data.paramValue} (${data.rawValue}) `
          } else {
            value = `${data.paramValue}`
          }
        }

        if (value.length < 2) {
          return value
        }
        return h(FlashText, {
          value: value,
        })
      },
    })
  })

  return columns
})

// 处理动态插槽缓存 + 虚拟滚动的数据展示异常
const handleScrollToTop = () => {
  setTimeout(() => {
    if (TableRef.value) {
      TableRef.value.scrollToTop(scrollTop.value + 1)

      setTimeout(() => {
        TableRef.value.scrollToTop(scrollTop.value - 1)
      }, 1)
    } else {
      return handleScrollToTop()
    }
  }, 1)
}

watch(
  [() => AITStore.refreshCounter],
  () => {
    handleScrollToTop()
  },
  {
    deep: true,
    immediate: true,
  }
)

const currentPack = ref()
let timer: any
watch(
  [() => AITStore.selectedPackages, () => appStore.satelliteMultiSelectList],
  () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      currentPack.value = AITStore.selectedPackages.find(
        (item) => item.pkgCode == props.win.value
      )
      console.log(currentPack.value, 'currentPack.value')
    }, 100)
  },
  {
    deep: true,
    immediate: true,
  }
)

const tableData = computed(() => {
  return (
    AITStore.selectedPackages.find(
      (e: ParamGroupRes) => e.pkgCode === props.win.value
    )?.paramList || []
  )
})

// 记录滚动位置
const scrollTop = ref(0)
const scrollChange = (data: any) => {
  scrollTop.value = data.scrollTop
}

// const satelliteTime = ref('')
// const insertTime = ref('')
// const packageId = ref('')
const MSGMap = ref<{
  [key: string]: {
    obj: onWSAitMessageOBJ
    dataMap: {
      [key: string]: { paramValue: string | number; rawValue: string | number }
    }
  }
}>({})

const changeData = (data: onWSAitMessageOBJ) => {
  MSGMap.value[data.packageId] = {
    obj: data,
    dataMap: {},
  }
  data.paramDataList.forEach((item) => {

    MSGMap.value[data.packageId].dataMap[item.paramId] = {
      paramValue: item.paramValue,
      rawValue: item.rawValue,
    }

    // dataMap.value[item.paramId] = {
    //   paramValue: item.paramValue,
    //   rawValue: item.rawValue,
    // }
  })
}

onMounted(() => {
  console.log('初始化 -------')
})

Bus.$on('onWSMessage', (data: onWSAitMessageOBJ) => {
  if (packId.value.includes(data.packageId)) {
    changeData(data)
  }
})

Bus.$on('changeTelemetryType', () => {
  MSGMap.value = {}
  console.log('----------changeTelemetryType----------')
})
</script>

<style scoped lang="scss">
:deep(.vxe-table--header-wrapper) {
  background: none !important;
}

:deep(.el-table-v2__table),
:deep(.el-table-v2__header-cell) {
  background-color: var(--bg-page) !important;
}

:deep(.el-table-v2__table) {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}

.checkbox-group-wrapper {
  overflow-y: hidden;
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--fill-darker) var(--fill-light);

  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(
      135deg,
      var(--fill-darker) 0%,
      var(--border-dark) 100%
    ) !important;
    border-radius: 4px;
    transition: background 0.3s ease;

    &:hover {
      background: linear-gradient(
        135deg,
        var(--text-regular) 0%,
        var(--fill-darker) 100%
      ) !important;
    }
  }
}

:deep(.param-name-column),
:deep(.el-checkbox__label) {
  display: block;
  line-height: 40px;
  // 单行文本
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);
}

.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

// 卫星表头样式
:deep(.satellite-header-wrapper) {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 0;

  .satellite-name {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-regular);
    line-height: 1.2;
  }

  .satellite-time {
    font-size: 12px;
    color: var(--text-regular);
    line-height: 1.2;
  }
}
</style>

<template>
  <div
    class="config-content overflow-hidden"
    id="config-content"
    ref="configContent"
    :class="{ height: height + 'px' }"
  >
    <Tabs scrollable value="配置内容" class="">
      <TabPane
        v-for="item in paramGroup"
        :key="item.value"
        :name="item.label"
        :label="item.label"
      />
      <!-- <div
        class="search flex items-center"
        v-if="PQStore.showDataQueryType == 'table'"
      >
        <div class="label">搜索 :</div>
        <div class="item flex w-full items-center">
          <span class="mx-[8px]">
            <svg-icon class="clock" icon-class="search-2" size="14px" />
          </span>
          <Input
            type="text"
            v-model="searchTxt"
            placeholder="请输入搜索内容"
            class="!h-[26px] !w-[calc(100%-40px)] rounded-none"
          />
        </div>
      </div> -->
      <div class="table">
        <vxe-table
          :data="PQStore.configList"
          align="center"
          ref="Table"
          :row-class-name="setRowClassName"
          :row-style="rowStyle"
          :height="tableHeight"
          :scroll-y="{ enabled: true, gt: 0 }"
        >
          <vxe-column type="seq" title="序号" width="50" />
          <vxe-column field="groupName" title="分系统">
            <template #default="{ row }">
              <div>
                <CustomTag :value="row.groupName" severity="success" />
              </div>
            </template>
          </vxe-column>
          <vxe-column
            field="authName"
            title="配置名称"
            align="center"
            show-overflow
          >
            <template #header>
              <div class="text-center">配置名称</div>
            </template>
          </vxe-column>
          <vxe-column field="createUser" title="配置人" />
          <vxe-column field="age2" title="可见范围" width="100px">
            <template #default="{ row }">
              <div>
                <CustomTag
                  :value="getAuthRangeLabel(row.authRange)"
                  severity="success"
                />
              </div>
            </template>
          </vxe-column>
          <vxe-column field="age3" title="操作" width="90">
            <template #default="{ row }">
              <div class="flex items-center" v-if="App.satellite">
                <div class="btn-primary btn-sm mr-1 cursor-pointer">
                  <Radio v-model="checkMap[row.id]" @change="setConfig(row)" />
                </div>
                <div
                  class="btn-danger btn-sm flex cursor-pointer items-center"
                  :class="{ active: row.check }"
                  @click="deleteConfig(row)"
                >
                  <svg-icon icon-class="remove" size="15px" />
                </div>
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </Tabs>

    <ConfirmDialog
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除参数配置【${currentRow?.authName}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteConfirm"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import {
  authQueryListRES,
  authRangeRemoveApi,
} from '@common/api/sat-basic/authRange'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { ConfirmDialog, Input, TabPane, Tabs } from '@monorepo/ui'

import Radio from '@/components/CustomForm/Radio.vue'
import CustomTag from '@/components/CustomTag.vue'

import { useAppStore, useParamQueryHook } from '@/store'
import Bus from '@/utils/eventbus'
import { randomWarmColor } from '@/utils/globalFunction'

import { authRangeList } from '../config'

const props = withDefaults(
  defineProps<{
    height: number
  }>(),
  {
    height: 240, // 默认高度 固定高度
  }
)

const App = useAppStore()
const PQStore = useParamQueryHook()

const tableHeight = computed(() => {
  return props.height - 40
})

const paramGroup = [
  {
    label: '配置内容',
    value: '配置内容',
  },
]

const checkMap = ref<{ [key: string]: boolean }>({})
const setConfig = (row: authQueryListRES) => {
  console.log('🚀 ~ setConfig ~ row:', row)
  checkMap.value = {}
  checkMap.value[row.id] = true
  if (!row.authDetail) {
    return
  }
  PQStore.setCurrentConfig(row)
  const config = JSON.parse(row.authDetail)

  // 如果有TableData 则设置
  if (config.tableData) {
    PQStore.setTableData(config.tableData)
  }

  Bus.$emit('configChange', config.paramTree)
  Bus.$emit('searchParamsChange', config)

  // 刷新图表数据
  nextTick(() => {
    Bus.$emit('refreshChart')
  })
}

const setCheckMap = () => {
  checkMap.value = {}
  if (!PQStore.currentConfig) {
    return
  }
  checkMap.value[PQStore.currentConfig.id] = true
}

watch([() => PQStore.currentConfig], () => {
  setCheckMap()
})

onMounted(() => {
  setCheckMap()
})

const setRowClassName = ({ row }: { row: authQueryListRES }) => {
  if (checkMap.value[row.id]) {
    return 'active-row'
  }
}

const initTableData = (paramGroup: any) => {
  const tableData: any = []
  Object.keys(paramGroup).forEach((key) => {
    paramGroup[key].forEach((item: any) => {
      if (!item.color) {
        item.color = randomWarmColor()
      }
      item.group = []
      if (App.satellite?.id) {
        item.satelliteName = App.satelliteIdNameMap[App.satellite?.id].cnName
      }
      tableData.push(item)
    })
  })

  PQStore.setTableData([
    {
      label: '全部',
      value: '全部',
      tableData: tableData,
    },
  ])
}

// Table.value.scrollTo
const scrollTo = () => {
  if (!PQStore.currentConfig || !PQStore.configList.length) {
    return
  }

  const index = PQStore.configList.findIndex((item: any) => {
    return item.id == PQStore.currentConfig?.id
  })

  nextTick(() => {
    let maxLimit = 10
    const deepScroll = () => {
      maxLimit -= 1
      if (maxLimit < 0) {
        return
      }
      let target = Number(index - 1) * 48
      Table.value?.scrollTo(0, target).then(() => {
        const _scroll = Table.value.getScroll()
        if (_scroll.scrollTop != target) {
          return setTimeout(() => {
            deepScroll()
          }, 10)
        }
      })
    }
    deepScroll()
  })
}
watch([() => PQStore.currentConfig, () => PQStore.configList], () => {
  scrollTo()
})
onMounted(() => {
  scrollTo()
})

// watch(
//   [() => PQStore.currentConfig],
//   () => {
//     if (!PQStore.currentConfig) {
//       checkMap.value = {}
//       return
//     }
//     setConfig(PQStore.currentConfig)
//     if (PQStore.currentConfig.authDetail) {
//       const { paramGroup, tableData } = JSON.parse(
//         PQStore.currentConfig.authDetail
//       )
//       if (!paramGroup) {
//         return console.log('无参数')
//       }
//       if (!tableData) {
//         initTableData(paramGroup)
//       } else {
//         console.log('有参数', tableData)

//         PQStore.setTableData(tableData)
//       }
//     }
//   },
//   {
//     immediate: true,
//   }
// )

const getAuthRangeLabel = (code: string) => {
  const item = authRangeList.find((item) => item.value == code)
  return item?.label || '-'
}

onMounted(() => {
  // 监听窗口变化
  window.addEventListener('resize', () => {
    setTimeout(() => {}, 310)
  })
})

const Table = ref()
watch([() => PQStore.contentHeight], () => {
  if (Table.value) {
    requestAnimationFrame(Table.value?.recalculate)
  }
})

const rowStyle = ({ row }: any) => {
  if (row.check) {
    return {
      backgroundColor: 'rgba(169, 223, 216, 0.20)  !important',
    }
  }
}

const deleteDialogVisible = ref(false)
const currentRow = ref<authQueryListRES>()
const deleteConfig = (row: authQueryListRES) => {
  deleteDialogVisible.value = true
  currentRow.value = row
}

const deleteLoading = ref(false)

const deleteConfirm = async () => {
  if (!currentRow.value || !App.satellite?.id) {
    return
  }
  deleteLoading.value = true
  const res = await authRangeRemoveApi({
    id: currentRow.value.id,
    satelliteId: App.satellite?.id,
  })
  if (res.status) {
    deleteDialogVisible.value = false
    ElMessage.success('删除成功')
    Bus.$emit('refreshConfigList')
  }
  deleteLoading.value = false
}
</script>
<style scoped lang="scss">
:deep(.el-tabs__header) {
  margin-bottom: 0 !important;
}

#app {
  .config-content {
    background-color: var(--bg-page) !important;
    border: 1px solid var(--border-dark) !important;
    border-radius: 12px;

    :deep(.p-tab) {
      background-color: var(--bg-page) !important;
      border: 0 !important;

      span {
        flex-wrap: nowrap;
        white-space: nowrap;
      }
    }

    :deep(.p-tablist-tab-list),
    :deep(.p-tablist) {
      background-color: var(--bg-page) !important;
    }

    :deep(.p-tablist) {
      overflow: hidden;
      border-top-left-radius: 12px;
      border-top-right-radius: 12px;
    }

    .search {
      height: 32px;
      padding: 0 16px;
      background-color: #3d3c40;
      transform: translateY(-2px);

      .label {
        font-size: var(--text-12);
        white-space: nowrap;
      }

      .ipt {
        flex: 1;
      }

      .icon {
        top: 50%;
        left: 22px;
        transform: translateY(-50%);
      }

      :deep(.el-input__wrapper) {
        box-shadow: none !important;
      }
      :deep(input) {
        width: 100%;
        font-size: var(--text-12);
        background-color: #3d3c40;
        border: 0;
      }
    }

    :deep(.vxe-table--body),
    :deep(.vxe-table--header) {
      width: 100% !important;
    }

    :deep(.vxe-table--border-line) {
      display: none !important;
    }

    :deep(.vxe-table--header-wrapper) {
      background-color: transparent !important;
    }

    :deep(.active-row) {
      position: relative;

      &::after {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        content: ' ';
        background: rgb(169 223 216 / 20%);
      }
    }

    .btn-danger {
      width: 30px;
      height: 18px;
      padding: 2px 8px;
      background: var(--label-switch-background);
      border-radius: 12px;
      transition: all 0.2s;

      &.active {
        color: #ff867f;
        background: rgb(162 63 57 / 40%);
      }

      &:hover {
        background: rgb(162 63 57 / 40%);

        :deep(use) {
          color: #ff867f;
        }
      }
    }
  }
}
</style>

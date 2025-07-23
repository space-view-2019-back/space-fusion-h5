<template>
  <div
    class="config-content overflow-hidden"
    id="config-content"
    ref="configContent"
    :class="{ height: height + 'px' }"
  >
    <Tabs scrollable value="配置内容" class="">
      <TabList>
        <Tab :value="item.value" v-for="item in paramGroup" :key="item.value">
          <span class="font-normal text-white">{{ item.label }}</span>
        </Tab>
      </TabList>
      <div
        class="search flex items-center"
        v-if="PQStore.showDataQueryType == 'table'"
      >
        <div class="label">搜索 :</div>
        <div class="ipt relative">
          <span class="icon absolute">
            <svg-icon class="clock" icon-class="search-2" size="14px" />
          </span>
          <InputText
            type="text"
            v-model="searchTxt"
            placeholder="请输入搜索内容"
          />
        </div>
      </div>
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
          <vxe-column field="createAt" title="配置人" />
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
                  v-auth="['删除配置', useRoute(), App.satellite.id]"
                >
                  <svg-icon icon-class="remove" size="15px" />
                </div>
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </Tabs>

    <DeleteConfirm
      v-model:visible="showDeleteConfirm"
      @confirm="confirmDelete"
      :label="currentRow?.authName"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import Radio from '@/components/CustomForm/Radio.vue'
import CustomTag from '@/components/CustomTag.vue'
import DeleteConfirm from '@/components/DeleteConfirm/index.vue'

import { authRangeRemoveApi } from '@/api/sat-basic/authRange'
import type { authQueryListRES } from '@/api/sat-basic/authRange'
import { useAppStore } from '@/store'
import { useDataQueryStore } from '@/store/modules/dataQuery'
import { useParamQueryHook } from '@/store/modules/paramQuery'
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
  return props.height - 30
})

const paramGroup = [
  {
    label: '配置内容',
    value: '配置内容',
  },
]

const searchTxt = ref('')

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
  console.log('🚀 ~ setConfig ~ config:', config)
  Bus.$emit('configChange', config.paramTree)
  Bus.$emit('searchParamsChange', config)

  // 刷新图表数据
  nextTick(() => {
    Bus.$emit('refreshChart')
  })
}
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
      Table.value.scrollTo(0, target).then(() => {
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

watch(
  [() => PQStore.currentConfig],
  () => {
    if (!PQStore.currentConfig) {
      checkMap.value = {}
      return
    }
    setConfig(PQStore.currentConfig)
    console.log('----中转----', PQStore.currentConfig)
    if (PQStore.currentConfig.authDetail) {
      const { paramGroup, tableData } = JSON.parse(
        PQStore.currentConfig.authDetail
      )
      if (!paramGroup) {
        return console.log('无参数')
      }
      if (!tableData) {
        initTableData(paramGroup)
      } else {
        console.log('有参数', tableData)

        PQStore.setTableData(tableData)
      }
    }
  },
  {
    immediate: true,
  }
)

onBeforeUnmount(() => {
  PQStore.setCurrentConfig(undefined)
})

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
    requestAnimationFrame(Table.value.recalculate)
  }
})

const rowStyle = ({ row }: any) => {
  if (row.check) {
    return {
      backgroundColor: 'rgba(169, 223, 216, 0.20)  !important',
    }
  }
}

const showDeleteConfirm = ref(false)
const currentRow = ref<authQueryListRES>()
const deleteConfig = (row: authQueryListRES) => {
  showDeleteConfirm.value = true
  currentRow.value = row
}
const confirmDelete = async () => {
  if (!currentRow.value || !App.satellite?.id) {
    return
  }
  const res = await authRangeRemoveApi({
    id: currentRow.value.id,
    satelliteId: App.satellite?.id,
  })
  if (res.status) {
    ElMessage.success('删除成功')
    Bus.$emit('refreshConfigList')
  }
}
</script>
<style scoped lang="scss">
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

      :deep(input) {
        width: 100%;
        padding-left: 45px;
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

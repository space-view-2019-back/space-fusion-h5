<template>
  <div class="h-full" ref="userProfileContainer">
    <div class="flex">
      <div class="w-[250px]">
        <div
          class="flex h-[56px] w-full items-center border-r border-b border-(--border-dark) pl-[12px] text-base"
        >
          组织架构
        </div>
        <DeptSelect :height="height - 40" class="w-[250px]" :disabled="true" />
      </div>

      <div class="flex-1 overflow-hidden">
        <div
          class="flex h-[56px] w-full items-center justify-between border-r border-b border-(--border-dark) pl-[4px] text-base"
        >
          <div class="pl-[12px]">合同列表</div>
          <div class="flex items-center gap-[10px]">
            <el-checkbox
              v-model="whetherQueryWillExpire"
              @change="handleCheckAllChange"
            >
              即将到期
            </el-checkbox>

            <CustomTag
              size="small"
              customType="info"
              :padding="8"
              class="cursor-pointer"
              @click="handAddContract"
              v-auth="['新增合同', route, 'contract']"
            >
              <span class="ml-[5px]">新增合同</span>
            </CustomTag>

            <CustomTag
              customType="info"
              class="cursor-pointer"
              @click="handleBatchImport"
              v-auth="['新增合同', route, 'contract']"
            >
              <span class="ml-[6px]">批量导入</span>
            </CustomTag>

            <CustomTag
              size="small"
              class="cursor-pointer"
              customType="info"
              @click="handleExport"
            >
              <span class="ml-[5px]">导出</span>
            </CustomTag>
          </div>
        </div>

        <div class="w-full pl-[5px]">
          <vxe-table
            :data="list"
            :height="height - 40"
            :scroll-y="{ enabled: true, gt: 10 }"
            :row-config="{ isHover: true }"
            ref="Table"
            :loading="loading"
            align="center"
            border="none"
            show-overflow
            :export-config="exportConfig"
            :merge-cells="mergeCells"
            :cell-class-name="cellClassName"
            @cell-mouseenter="handleCellMouseEnter"
            @cell-mouseleave="handleCellMouseLeave"
            class="w-full"
          >
            <vxe-column field="customSeq" title="序号" width="50">
              <template #default="{ row }">
                <span>{{ getCustomSeq(row) }}</span>
              </template>
            </vxe-column>
            <vxe-column
              field="nickname"
              title="姓名"
              width="200"
              :filters="nickNameOptions"
              :filter-method="filterNickMethod"
              :filter-recover-method="filterNicknameRecoverMethod"
              :filter-reset-method="resetFilter"
            >
              <template #default="{ row }">
                <div>
                  <CustomTag size="small" :padding="8">
                    {{ row.nickname }}
                  </CustomTag>
                </div>
              </template>

              <template #filter="{ $panel, column }">
                <Input
                  class="my-input"
                  type="type"
                  auto-focus
                  v-for="(option, index) in column.filters"
                  :key="index"
                  v-model="option.data"
                  @input="$panel.changeOption($event, !!option.data, option)"
                  @keyup.enter="$panel.confirmFilter()"
                  placeholder="按回车确认筛选"
                />
              </template>
            </vxe-column>
            <vxe-column field="companyName" title="公司名称" />
            <vxe-column
              field="contractType"
              title="合同类型"
              width="100"
              :filters="ContractTypeOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                {{
                  ContractTypeOptions.find((i) => i.value == row.contractType)
                    ?.label
                }}
              </template>
            </vxe-column>
            <!-- <vxe-column field="contractNo" title="合同编号" /> -->
            <vxe-column field="startDate" title="开始时间" width="180" />
            <vxe-column field="endDate" title="结束时间" width="180" />
            <!-- <vxe-column field="signDate" title="签订时间" width="130" /> -->
            <!-- <vxe-column field="terminationDate" title="终止时间" width="130" /> -->
            <vxe-column
              field="whetherOpenEnded"
              title="是否无固定期限"
              width="150"
              :filters="whetherOpenEndedOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <CustomTag
                  :customType="row.whetherOpenEnded ? 'success' : 'warning'"
                >
                  {{ row.whetherOpenEnded ? '是' : '否' }}
                </CustomTag>
              </template>
            </vxe-column>
            <!-- 操作 -->
            <vxe-column field="operate" title="操作" width="100">
              <template #default="{ row }">
                <div>
                  <Button
                    type="info"
                    size="small"
                    text
                    class="!p-[5px]"
                    @click="handleEdit(row)"
                  >
                    <svg-icon
                      icon-class="edit"
                      size="22"
                      color="var(--icon-primary)"
                      v-auth="['新增合同', route, 'contract']"
                    />
                  </Button>

                  <Button
                    type="info"
                    size="small"
                    text
                    class="!ml-[5px] !p-[5px]"
                    @click="handleDelete(row)"
                    v-auth="['删除合同', route, 'contract']"
                  >
                    <svg-icon
                      icon-class="remove"
                      size="22"
                      color="var(--error-color)"
                    />
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
    </div>

    <AddContractDialog
      v-model:visible="addHonorDialogVisible"
      @refresh="getList"
    />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.nickname}】合同吗？`"
      :confirm-type="`danger`"
      @confirm="ConfirmDelete"
      :loading="deleteLoading"
      append-to-body
    />

    <ContractBatchImport
      v-model:visible="batchImportDialogVisible"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Search } from '@element-plus/icons-vue'
import { userContractDeleteApi, userContractListApi } from '@oa/api/userProfile'
import Avatar from '@oa/components/Avatar.vue'
import CustomTag from '@oa/components/CustomTag.vue'
import { useAppStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'
import type { VxeTablePropTypes } from 'vxe-table'

import { computed, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog, DatePicker, Input } from '@monorepo/ui'

import { ContractTypeOptions } from '../enum'
import AddContractDialog from './AddContractDialog.vue'
import ContractBatchImport from './ContractBatchImport.vue'
import DeptSelect from './DeptSelect.vue'

const loading = ref(false)
const search = reactive({
  name: '',
  role: '',
  status: '',
  date: [],
  terminationDate: [],
})

const addHonorDialogVisible = ref(false)
const batchImportDialogVisible = ref(false)

const whetherQueryWillExpire = ref(false)
const handleCheckAllChange = (val: any) => {
  whetherQueryWillExpire.value = val
  getList()
}

const whetherOpenEndedOptions = ref([
  { label: '是', value: true },
  { label: '否', value: false },
])

const userProfileContainer = ref<any>(null)
const { height } = useElementSize(userProfileContainer)

const app = useAppStore()
const User = useUserStore()
const route = useRoute()

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.name) {
      return item
    }

    if (PinyinMatch.match(item.nickname, search.name)) {
      return item
    }

    if (PinyinMatch.match(item.companyName, search.name)) {
      return item
    }
  })
})
let timer = 0
watch(
  [() => [search.date, search.terminationDate]],
  () => {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      getList()
    }, 300)
  },
  {
    deep: true,
  }
)
const handleEdit = (row: any) => {
  eventbus.$emit('editContract', row)
}

const resetFilter = () => {
  nickNameOptions.value = [{ data: '' }]

  setTimeout(() => {
    const tableData = Table.value?.getTableData()
    if (tableData) {
      calculateMergeCells(tableData.visibleData)
    }
  }, 10)
}

// 创建一个简单的输入框筛选
const filterNicknameRecoverMethod: any = ({ option }: any) => {
  // 如果是自定义筛选模板，当为点击确认时，该选项将被恢复为默认值
  option.data = ''
}
const nickNameOptions = ref<any>([{ data: '' }])

const filterNickMethod: any = ({ option, row }: any) => {
  setTimeout(() => {
    const tableData = Table.value?.getTableData()
    if (tableData) {
      calculateMergeCells(tableData.visibleData)
    }
  }, 10)

  if (!option.data) {
    return true
  }

  if (PinyinMatch.match(row.nickname, option.data)) {
    return true
  }

  return false
}

const Table = ref()

watch(
  [() => app.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

watch([() => User.currentDept], () => {
  getList()
})

const tableData = ref<any[]>([])
const getList = async () => {
  if (loading.value) {
    return
  }

  loading.value = true

  try {
    const query: any = {
      deptIdList: User.currentDept ? [User.currentDept] : [],
      whetherQueryWillExpire: whetherQueryWillExpire.value,
    }

    if (search.date?.length) {
      query.startDate = search.date[0]
      query.endDate = search.date[1]
    }

    if (search.terminationDate?.length) {
      query.terminationDateStart = search.terminationDate[0]
      query.terminationDateEnd = search.terminationDate[1]
    }

    const res = await userContractListApi(query)
    tableData.value =
      res.info.records.map((i: any) => {
        return {
          ...i,
          contractType: String(i.contractType),
        }
      }) || []

    calculateMergeCells()
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const cellClassName = ({ row, column }: any) => {
  if (selectRowAll.value) {
    if (row.nickname === hoverNickname.value) {
      return 'merged-row-hover'
    }
  }

  if (
    row.nickname === hoverNickname.value &&
    (column.field === 'nickname' ||
      column.field === 'deptId' ||
      column.field === 'customSeq')
  ) {
    return 'merged-row-hover'
  }
  return ''
}

const hoverNickname = ref('')
const selectRowAll = ref(false)

const hoverRowId = ref('')
const handleCellMouseEnter = (params: any) => {
  const { row, column } = params

  if (row.id === hoverRowId.value) {
    return
  }

  hoverRowId.value = row.id

  if (
    column.field === 'nickname' ||
    column.field === 'deptId' ||
    column.field === 'customSeq'
  ) {
    selectRowAll.value = true
  } else {
    selectRowAll.value = false
  }
  hoverNickname.value = row.nickname
}

const handleCellMouseLeave = (params: any) => {
  const { row, column } = params

  if (row.id === hoverRowId.value) {
    return
  }

  selectRowAll.value = false
  hoverNickname.value = ''
}

// 获取自定义序号
const getCustomSeq = (row: any) => {
  return customSeqMap.value.get(row.nickname) || 0
}

// 合并单元格配置
const mergeCells = ref<any[]>([])
const customSeqMap = ref<Map<string, number>>(new Map())
// 计算行合并的逻辑
const calculateMergeCells = (data?: any[]) => {
  customSeqMap.value.clear()
  const _tableData = data || tableData.value
  if (!_tableData || _tableData.length === 0) {
    mergeCells.value = []
    return
  }

  const mergeConfig: any[] = []
  const nicknameGroups = new Map()
  const seenNicknames = new Set()
  let customSeqCounter = 1

  // 按nickname分组，记录每组的起始索引和数量
  _tableData.forEach((item, index) => {
    const nickname = item.nickname

    // 为每个唯一的nickname分配序号
    if (!seenNicknames.has(nickname)) {
      customSeqMap.value.set(nickname, customSeqCounter++)
      seenNicknames.add(nickname)
    }

    if (!nicknameGroups.has(nickname)) {
      nicknameGroups.set(nickname, { startIndex: index, count: 1 })
    } else {
      nicknameGroups.get(nickname).count++
    }
  })

  // 为每个分组创建合并配置
  nicknameGroups.forEach((group) => {
    if (group.count > 1) {
      // 合并序号列
      mergeConfig.push({
        row: group.startIndex,
        col: 0, // 序号列索引
        rowspan: group.count,
        colspan: 1,
      })

      // 合并获奖人列
      mergeConfig.push({
        row: group.startIndex,
        col: 1, // nickname列索引
        rowspan: group.count,
        colspan: 1,
      })
    }
  })

  mergeCells.value = mergeConfig
}

const confirmDialogVisible = ref(false)
const deleteData = ref()
const handleDelete = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const deleteLoading = ref(false)
const ConfirmDelete = async () => {
  deleteLoading.value = true

  try {
    const res = await userContractDeleteApi(deleteData.value.id)
    if (res.status) {
      deleteLoading.value = false
      confirmDialogVisible.value = false
      ElMessage.success('删除成功')
      getList()
    }
  } catch (error) {
    console.log(error)
  } finally {
    deleteLoading.value = false
  }
}

const getRole = (role: string) => {
  return User.roleList.find((i) => i.value == role)?.label || '--'
}

const handAddContract = () => {
  addHonorDialogVisible.value = true
}

const handleBatchImport = () => {
  eventbus.$emit('batchImportContract')
}

onMounted(() => {
  getList()
})

const exportConfig = reactive<VxeTablePropTypes.ExportConfig>({
  filename: `导出文件名${Date.now()}`,
  sheetName: `导出标题${Date.now()}`,
})
const handleExport = () => {
  const $table = Table.value
  if ($table) {
    $table.openExport()
  }
}
</script>

<style scoped lang="scss">
:deep(.vxe-table--render-wrapper) {
  background-color: var(--fill-dark);
  color: var(--text-primary);

  .vxe-filter--btn {
    font-size: 12px !important;
  }
  .vxe-table--header-wrapper {
    background-color: transparent !important;
  }
  .vxe-header--column {
    background-color: transparent !important;
    border-bottom: 1px solid var(--border-dark);
  }
  .vxe-table--header-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }

  .row--hover {
    background: var(--fill-light);
  }
  .merged-row-hover {
    background: var(--fill-light) !important;
  }
}
</style>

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
        <!-- <Button size="small" @click="handleBatchImport">
          <div class="flex items-center">
            <svg-icon icon-class="导入" size="14" color="var(--icon-primary)" />
            <span class="ml-[6px]">批量导入</span>
          </div>
        </Button> -->

        <div
          class="flex h-[56px] w-full items-center justify-between border-r border-b border-(--border-dark) pl-[4px] text-base"
        >
          <div class="pl-[12px]">荣誉列表</div>
          <div>
            <CustomTag
              size="small"
              customType="info"
              class="mr-[8px] !h-[24px] cursor-pointer"
              :padding="8"
              @click="addHonorDialogVisible = true"
              v-auth="['新增荣誉', route, 'honor']"
            >
              <span class="ml-[5px]">新增荣誉证书</span>
            </CustomTag>

            <CustomTag
              size="small"
              customType="info"
              class="mr-[8px] !h-[24px] cursor-pointer"
              :padding="8"
              @click="handleBatchImport"
              v-auth="['新增荣誉', route, 'honor']"
            >
              <span class="ml-[5px]">批量新增荣誉证书</span>
            </CustomTag>

            <CustomTag
              size="small"
              customType="info"
              class="!h-[24px] cursor-pointer"
              @click="handleExport"
            >
              <span class="ml-[5px]">导出</span>
            </CustomTag>
          </div>
        </div>

        <div class="w-full pl-[5px]">
          <vxe-table
            :data="tableData"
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
              title="获奖人"
              :filters="nickNameOptions"
              :filter-method="filterNickMethod"
              :filter-recover-method="filterNicknameRecoverMethod"
              width="150"
            >
              <template #default="{ row }">
                <div class="text-center">
                  <CustomTag>{{ row.nickname }}</CustomTag>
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

            <vxe-column field="deptId" title="部门" width="150">
              <template #default="{ row }">
                <div class="text-center">
                  <div>{{ getDeptName(row) }}</div>
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="awardName"
              title="荣誉名称"
              :filters="awardNameOptions"
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
              min-width="200"
            >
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

            <vxe-column
              field="awardType"
              title="荣誉类别"
              :filters="awardTypeOptions"
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
            >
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
            <vxe-column
              field="issueOrg"
              title="颁发机构"
              :filters="issueOrgOptions"
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
            >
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
            <vxe-column field="awardDate" title="获得荣誉时间" width="150" />
            <vxe-column field="description" title="荣誉描述" />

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
                    v-auth="['新增荣誉', route, 'honor']"
                  >
                    <svg-icon
                      icon-class="edit"
                      size="22"
                      color="var(--icon-primary)"
                    />
                  </Button>
                  <Button
                    type="info"
                    size="small"
                    text
                    class="!ml-[5px] !p-[5px]"
                    @click="handleDelete(row)"
                    v-auth="['删除', route, 'honor']"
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

    <AddHonorDialog
      v-model:visible="addHonorDialogVisible"
      @refresh="getList"
    />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.awardName}】吗？`"
      :confirm-type="`danger`"
      @confirm="ConfirmDelete"
      :loading="deleteLoading"
      append-to-body
    />

    <HonorBatchImport
      v-model:visible="batchImportDialogVisible"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'
import type { VxeTablePropTypes } from 'vxe-table'

import { onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog, Input } from '@monorepo/ui'

import Avatar from '@oa/components/Avatar.vue'
import CustomTag from '@oa/components/CustomTag.vue'

import {
  userAwardDeleteApi,
  userAwardListPageApi,
  UserAwardListPageApiRecord,
} from '@oa/api/userProfile'
import { useAppStore, useUserStore } from '@oa/store'
import { useProfileStore } from '@oa/store/modules/profile'
import eventbus from '@oa/utils/eventbus'

import AddHonorDialog from './AddHonorDialog.vue'
import DeptSelect from './DeptSelect.vue'
import HonorBatchImport from './HonorBatchImport.vue'

const loading = ref(false)
const search = reactive({
  name: '',
  role: '',
  status: '',
})

const addHonorDialogVisible = ref(false)
const batchImportDialogVisible = ref(false)

const userProfileContainer = ref<any>(null)
const { height } = useElementSize(userProfileContainer)

const app = useAppStore()
const User = useUserStore()
const Profile = useProfileStore()
const route = useRoute()

let timer = 0
watch(
  [() => search],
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

watch([() => User.currentDept], () => {
  getList()
})

const handleEdit = (row: any) => {
  eventbus.$emit('editHonor', row)
}

const handleEdit2 = (row: any) => {
  eventbus.$emit('editHonor', row)
}

// 创建一个简单的输入框筛选
const filterNicknameRecoverMethod: any = ({ option }: any) => {
  // 如果是自定义筛选模板，当为点击确认时，该选项将被恢复为默认值
  option.data = ''
}
const nickNameOptions = ref<any>([{ data: '' }])

const filterNickMethod: any = ({ option, row }: any) => {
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

const tableData = ref<UserAwardListPageApiRecord[]>([])

// 合并单元格配置
const mergeCells = ref<any[]>([])

// 自定义序号映射
const customSeqMap = ref<Map<string, number>>(new Map())

// 计算行合并的逻辑
const calculateMergeCells = () => {
  if (!tableData.value || tableData.value.length === 0) {
    mergeCells.value = []
    customSeqMap.value.clear()
    return
  }

  const mergeConfig: any[] = []
  const nicknameGroups = new Map()
  const seenNicknames = new Set()
  let customSeqCounter = 1

  // 按nickname分组，记录每组的起始索引和数量，同时生成自定义序号
  tableData.value.forEach((item, index) => {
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

      // 合并部门列
      mergeConfig.push({
        row: group.startIndex,
        col: 2, // 部门列索引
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

// 获取自定义序号
const getCustomSeq = (row: any) => {
  return customSeqMap.value.get(row.nickname) || 0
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
const handleCellMouseEnter = (params: any) => {
  const { row, column } = params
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

const handleCellMouseLeave = () => {
  selectRowAll.value = false
  hoverNickname.value = ''
}

const awardNameOptions = ref<any>([{ data: '' }])
// 荣誉类别
const awardTypeOptions = ref<any>([{ data: '' }])
// 颁发机构
const issueOrgOptions = ref<any>([{ data: '' }])

const filterRecoverMethod: any = ({ option }: any) => {
  // 如果是自定义筛选模板，当为点击确认时，该选项将被恢复为默认值
  option.data = ''
}
const filterMethod: any = ({ option, row, column }: any) => {
  if (!option.data) {
    return true
  }

  if (PinyinMatch.match(row[column.field], option.data)) {
    return true
  }

  return false
}

/**
 * 获取部门名称
 */
const getDeptName = (row: any) => {
  const dept = Profile.deptListMap[row.deptId]
  return dept?.deptName || '-'
}

const getList = async () => {
  if (loading.value) {
    return
  }

  loading.value = true

  try {
    const res = await userAwardListPageApi({
      deptIdList: User.currentDept ? [User.currentDept] : [],
    })
    tableData.value = res.info.records || []

    // 计算合并单元格
    calculateMergeCells()
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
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
  const res = await userAwardDeleteApi(deleteData.value.id)
  if (res.status) {
    deleteLoading.value = false
    confirmDialogVisible.value = false
    ElMessage.success('删除成功')
    getList()
  }
}

const getRole = (role: string) => {
  return User.roleList.find((i) => i.value == role)?.label || '--'
}

const handleBatchImport = (row?: any) => {
  eventbus.$emit('batchImportHonor', row)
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

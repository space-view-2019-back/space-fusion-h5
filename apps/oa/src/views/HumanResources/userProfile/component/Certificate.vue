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
          <div class="pl-[12px]">证书列表</div>
          <div>
            <CustomTag
              size="small"
              customType="info"
              class="mr-[8px] !h-[24px] cursor-pointer"
              :padding="8"
              @click="addHonorDialogVisible = true"
              v-auth="['新增证书', route, 'certificate']"
            >
              <span class="ml-[5px]">新增员工证书</span>
            </CustomTag>

            <CustomTag
              size="small"
              customType="info"
              class="mr-[8px] !h-[24px] cursor-pointer"
              :padding="8"
              @click="handleBatchImport"
              v-auth="['新增证书', route, 'certificate']"
            >
              <span class="ml-[5px]">批量导入员工证书</span>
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
            :data="list"
            :height="height - 40"
            :scroll-y="{ enabled: true, gt: 10 }"
            :row-config="{ isHover: true }"
            :merge-cells="mergeCells"
            :loading="loading"
            ref="Table"
            align="center"
            border="none"
            show-overflow
            :export-config="exportConfig"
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
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
              :filter-reset-method="resetFilter"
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

            <!-- pulldown -->
            <vxe-column
              field="certificateName"
              title="证书名称"
              width="200"
              :filters="certificateNameOptions"
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
              :filter-reset-method="resetFilter"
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
              field="certificateNo"
              title="证书编号"
              width="150"
              :filters="certificateNoOptions"
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
              :filter-reset-method="resetFilter"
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
              field="type"
              title="证书类别"
              width="150"
              :filters="CertificateTypeOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row._type }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="issueOrg"
              title="颁发机构"
              width="150"
              :filters="issueOrgOptions"
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
              :filter-reset-method="resetFilter"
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
            <vxe-column field="issueDate" title="发证时间" width="150" />
            <vxe-column field="expireDate" title="复审时间" align="left">
              <template #default="{ row }">
                <div class="flex items-center text-center">
                  <div>{{ row.expireDate || '-' }}</div>
                  <CustomTag
                    v-if="row.whetherNeedReview"
                    customType="success"
                    class="ml-[8px]"
                    :padding="8"
                  >
                    <span>需复审</span>
                  </CustomTag>
                </div>
              </template>
            </vxe-column>
            <!-- <vxe-column field="sideType" title="外部类型" width="100">
              <template #default="{ row }">
                <div class="text-center">
                  <CustomTag>内部</CustomTag>
                </div>
              </template>
            </vxe-column> -->
            <vxe-column field="description" title="证书描述" width="200" />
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
                    v-auth="['新增证书', route, 'certificate']"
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
                    v-auth="['删除', route, 'certificate']"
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

    <AddCertificateDialog
      v-model:visible="addHonorDialogVisible"
      @refresh="getList"
    />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.certificateName}】吗？`"
      :confirm-type="`danger`"
      @confirm="ConfirmDelete"
      :loading="deleteLoading"
      append-to-body
    />

    <CertificateBatchImport
      v-model:visible="batchImportDialogVisible"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { getUserListRES } from '@common/api/sat-basic/types/UserModelTypes'
import {
  changeUserStatusApi,
  forceLogoutApi,
  getUserList,
} from '@common/api/sat-basic/UserModel'
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'
import type { VxeTableInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  ConfirmDialog,
  Input,
  Select,
  SelectOption,
  SelectV2,
  Switch,
  Tag,
} from '@monorepo/ui'

import Avatar from '@oa/components/Avatar.vue'
import CustomTag from '@oa/components/CustomTag.vue'

import {
  userCertificateDeleteApi,
  userCertificateListApi,
  UserCertificateListApiRecord,
} from '@oa/api/userProfile'
import { useAppStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import { CertificateTypeMap, CertificateTypeOptions } from '../enum/index'
import AddCertificateDialog from './AddCertificateDialog.vue'
import CertificateBatchImport from './CertificateBatchImport.vue'
import DeptSelect from './DeptSelect.vue'

const route = useRoute()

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
const handleEdit = (row: any) => {
  eventbus.$emit('editCertificate', row)
}

const Table = ref()

const cellClassName: VxeTablePropTypes.CellClassName<any> = ({
  row,
  column,
}) => {
  if (selectRowAll.value) {
    if (row.nickname === hoverNickname.value) {
      return 'merged-row-hover'
    }
  }

  if (
    row.nickname === hoverNickname.value &&
    (column.field === 'nickname' || column.field === 'customSeq')
  ) {
    return 'merged-row-hover'
  }

  if (!row.whetherNeedReview) {
    return
  }

  // expireDate
  // 距离复审日期一个月  或者已过复审日期 则变黄色
  if (
    [
      'certificateName',
      'expireDate',
      'type',
      'issueOrg',
      'issueDate',
      'expireDate',
      'sideType',
      'certificateNo',
      'description',
      'operate',
    ].includes(column.field)
  ) {
    const expireDate = new Date(row.expireDate)
    const now = new Date()
    const diffTime = expireDate.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    if (diffDays <= 30) {
      return 'col-red'
    }
  }
  return null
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

  if (column.field === 'nickname' || column.field === 'customSeq') {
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

const resetFilter = (data: any) => {
  if (data.column.field === 'nickname') {
    nickNameOptions.value = [{ data: '' }]
  }
  if (data.column.field === 'certificateName') {
    certificateNameOptions.value = [{ data: '' }]
  }
  if (data.column.field === 'certificateNo') {
    certificateNoOptions.value = [{ data: '' }]
  }

  if (data.column.field === 'issueOrg') {
    issueOrgOptions.value = [{ data: '' }]
  }

  setTimeout(() => {
    const tableData = Table.value?.getTableData()
    if (tableData) {
      calculateMergeCells(tableData.visibleData)
    }
  }, 10)
}

// 创建一个简单的输入框筛选
const filterRecoverMethod: any = ({ option }: any) => {
  // 如果是自定义筛选模板，当为点击确认时，该选项将被恢复为默认值
  option.data = ''
}
const nickNameOptions = ref<any>([{ data: '' }])
const certificateNameOptions = ref<any>([{ data: '' }])
const certificateNoOptions = ref<any>([{ data: '' }])
const issueOrgOptions = ref<any>([{ data: '' }])

const filterMethod: any = ({ option, row, column }: any) => {
  setTimeout(() => {
    const tableData = Table.value?.getTableData()
    if (tableData) {
      calculateMergeCells(tableData.visibleData)
    }
  }, 10)

  if (!option.data) {
    return true
  }

  if (PinyinMatch.match(row[column.field], option.data)) {
    return true
  }

  return false
}
watch([() => User.currentDept], () => {
  getList()
})

watch(
  [() => app.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

const tableData = ref<UserCertificateListApiRecord[]>([])

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.name) {
      return item
    }

    if (PinyinMatch.match(item.nickname, search.name)) {
      return item
    }

    if (PinyinMatch.match(item.certificateName, search.name)) {
      return item
    }
  })
})

const getList = async () => {
  if (loading.value) {
    return
  }

  loading.value = true

  try {
    const res = await userCertificateListApi({
      deptIdList: User.currentDept ? [User.currentDept] : [],
    })
    tableData.value = res.info.records.map((i: any) => {
      return {
        ...i,
        _type: CertificateTypeMap[i.type] || '-',
        type: String(i.type),
        deptId: search.name ? '' : User.currentDept,
      }
    })

    // 计算合并单元格
    calculateMergeCells()
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

/**
 * 获取部门名称
 */
const getDeptName = (row: any) => {
  const names = User.gteDeptName(row.deptPathList)
  return names.join('/') || '-'
}

// 自定义序号映射
const customSeqMap = ref<Map<string, number>>(new Map())

// 合并单元格配置
const mergeCells = ref<any[]>([])
// 计算行合并的逻辑
const calculateMergeCells = (data?: any[]) => {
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
    const res = await userCertificateDeleteApi(deleteData.value.id)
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

const handleBatchImport = () => {
  eventbus.$emit('batchImportCertificate')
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

::v-deep(.col-red) {
  background-color: var(--color-warning-9);
  color: var(--text-primary);
}
</style>

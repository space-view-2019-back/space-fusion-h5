<template>
  <div class="h-full" ref="userProfileContainer">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <div class="flex items-center gap-[10px]">
          <Button size="small" @click="addHonorDialogVisible = true">
            <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
            <span class="ml-[4px]">新增员工合同</span>
          </Button>
          <Input
            v-model="search.name"
            placeholder="筛选员工、公司名称"
            size="small"
            class="!w-[200px]"
            :prefix-icon="Search"
          />

          <DatePicker
            v-model="search.date"
            placeholder="筛选合同时间"
            size="small"
            class="!w-[300px]"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            date-format="YYYY-MM-DD"
            time-format="HH:mm"
            start-placeholder="合同开始时间"
            end-placeholder="合同结束时间"
          />

          <DatePicker
            v-model="search.terminationDate"
            placeholder="筛选合同时间"
            size="small"
            class="!w-[300px]"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            date-format="YYYY-MM-DD"
            time-format="HH:mm"
            start-placeholder="终止时间(起)"
            end-placeholder="终止时间(止)"
          />
        </div>
      </div>

      <div class="flex items-center gap-[10px]">
        <Button size="small" @click="handleBatchImport">
          <div class="flex items-center">
            <svg-icon icon-class="导入" size="14" color="var(--icon-primary)" />
            <span class="ml-[6px]">批量导入</span>
          </div>
        </Button>

        <vxe-toolbar ref="toolbarRef" size="small">
          <template #tools>
            <Button size="small" @click="handleExport">
              <svg-icon
                icon-class="导出"
                size="12"
                color="var(--icon-primary)"
              />

              <span class="ml-[6px]">导出</span>
            </Button>
          </template>
        </vxe-toolbar>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        :data="list"
        :height="height - 40"
        :scroll-y="{ enabled: true, gt: 10 }"
        :row-config="{ isHover: true }"
        ref="Table"
        align="center"
        border="none"
        :export-config="exportConfig"
        class="w-full"
      >
        <vxe-column type="seq" width="50" />
        <vxe-column field="nickname" title="员工名称" />
        <vxe-column field="companyName" title="公司名称" />
        <vxe-column field="contractType" title="合同类型">
          <template #default="{ row }">
            {{
              ContractTypeOptions.find((i) => i.value == row.contractType)
                ?.label
            }}
          </template>
        </vxe-column>
        <vxe-column field="contractNo" title="合同编号" />
        <vxe-column field="startDate" title="开始时间" />
        <vxe-column field="endDate" title="结束时间" />
        <vxe-column field="signDate" title="签订时间" />
        <vxe-column field="terminationDate" title="终止时间" />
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
                />
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="!ml-[5px] !p-[5px]"
                @click="handleDelete(row)"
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
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'
import type { VxeTableInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, onMounted, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  ConfirmDialog,
  DatePicker,
  Input,
  Select,
  SelectOption,
  SelectV2,
  Switch,
  Tag,
} from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import { getUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import {
  changeUserStatusApi,
  forceLogoutApi,
  getUserList,
} from '@/api/sat-basic/UserModel'
import { userContractDeleteApi, userContractListApi } from '@/api/userProfile'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import { ContractTypeOptions } from '../enum'
import AddContractDialog from './AddContractDialog.vue'
import ContractBatchImport from './ContractBatchImport.vue'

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

const userProfileContainer = ref<any>(null)
const { height } = useElementSize(userProfileContainer)

const app = useAppStore()
const User = useUserStore()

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

const Table = ref()

watch(
  [() => app.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

const tableData = ref<any[]>([])
const getList = async () => {
  if (loading.value) {
    return
  }

  loading.value = true

  try {
    const query: any = {}

    if (search.date?.length) {
      query.startDate = search.date[0]
      query.endDate = search.date[1]
    }

    if (search.terminationDate?.length) {
      query.terminationDateStart = search.terminationDate[0]
      query.terminationDateEnd = search.terminationDate[1]
    }

    const res = await userContractListApi(query)
    tableData.value = res.info.records || []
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
  .vxe-header--column {
    background-color: var(--info-color);
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--info-color);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>

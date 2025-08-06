<template>
  <div class="h-full" ref="userProfileContainer">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <div class="flex items-center gap-[10px]">
          <Button size="small" @click="addHonorDialogVisible = true">
            <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
            <span class="ml-[4px]">新增员工证书</span>
          </Button>
          <Input
            v-model="search.name"
            placeholder="筛选员工、证书名称"
            size="small"
            class="!w-[200px]"
            :prefix-icon="Search"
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
        <vxe-column field="nickname" title="获奖人" />
        <vxe-column field="certificateName" title="证书名称" />
        <vxe-column field="issueOrg" title="颁发机构" />
        <vxe-column field="issueDate" title="发证时间" />
        <vxe-column field="expireDate" title="到期时间" />
        <vxe-column field="certificateNo" title="证书编号" />
        <vxe-column field="type" title="证书类别" />
        <vxe-column field="description" title="证书描述" />
        <vxe-column field="mobile" title="获奖人手机号" />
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
import {
  userCertificateDeleteApi,
  userCertificateListApi,
  UserCertificateListApiRecord,
} from '@/api/userProfile'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import { CertificateTypeMap, CertificateTypeOptions } from '../enum/index'
import AddCertificateDialog from './AddCertificateDialog.vue'
import CertificateBatchImport from './CertificateBatchImport.vue'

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
  eventbus.$emit('editHonor', row)
}

const Table = ref()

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
    const res = await userCertificateListApi({})
    tableData.value = res.info.records.map((i: any) => {
      return {
        ...i,
        type: CertificateTypeMap[i.type] || '-',
      }
    })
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

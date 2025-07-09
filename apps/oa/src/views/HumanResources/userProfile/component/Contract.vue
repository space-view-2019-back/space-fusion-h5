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
        </div>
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
      :title="`确定删除【${deleteData?.certificateName}】吗？`"
      :confirm-type="`danger`"
      @confirm="ConfirmDelete"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'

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
import { userContractDeleteApi, userContractListApi } from '@/api/userProfile'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import { ContractTypeOptions } from '../enum'
import AddContractDialog from './AddContractDialog.vue'

const loading = ref(false)
const search = reactive({
  name: '',
  role: '',
  status: '',
})

const addHonorDialogVisible = ref(false)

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
// let timer = 0
// watch(
//   [() => search],
//   () => {
//     clearTimeout(timer)
//     timer = setTimeout(async () => {
//       getList()
//     }, 300)
//   },
//   {
//     deep: true,
//   }
// )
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
    const res = await userContractListApi({})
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

onMounted(() => {
  getList()
})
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

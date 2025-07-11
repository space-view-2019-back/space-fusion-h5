<template>
  <div class="h-full" ref="userProfileContainer">
    <div class="flex items-center justify-between">
      <div class="flex w-full items-center justify-between gap-[10px]">
        <div class="flex items-center gap-[10px]">
          <Input
            v-model="search.name"
            placeholder="输入员工名称"
            size="small"
            class="!w-[200px]"
            :prefix-icon="Search"
          />

          <SelectV2
            v-model="search.role"
            class="!w-56"
            size="small"
            clearable
            :options="User.roleList"
          />

          <SelectV2
            placeholder="所有员工"
            v-model="search.status"
            :options="statusTypes"
            class="!w-56"
            size="small"
            clearable
          />
        </div>

        <Button size="small" @click="handleAddUserProfile">
          <svg-icon icon-class="add" size="12" color="var(--icon-primary)" />
          <span class="ml-[5px]">新增</span>
        </Button>
      </div>
    </div>

    <div class="mt-[12px] flex">
      <DeptSelect :height="height - 40" class="w-[250px]" :disabled="true" />

      <vxe-table
        :data="tableData"
        :height="height - 40"
        :class="{ 'use-vxe-loading': loading }"
        :scroll-y="{ enabled: true, gt: 0 }"
        :row-config="{ isHover: true }"
        :auto-resize="false"
        ref="Table"
        align="center"
        border="none"
        class="w-[calc(100%-250px)]"
      >
        <vxe-column type="seq" width="50" />
        <vxe-column field="avatar" title="头像" width="80">
          <template #default="{ row }">
            <div class="avatar">
              <Avatar :src="row.avatar" :label="row.nickname" :size="30" />
            </div>
          </template>
        </vxe-column>
        <vxe-column field="mobile" title="手机号" />
        <vxe-column field="nickname" title="昵称" width="100" />
        <vxe-column field="deptId" title="部门">
          <template #default="{ row }">
            <div class="text-center">
              <div>{{ getDeptName(row) }}</div>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="parentId" title="上级领导(行政)" width="120">
          <template #default="{ row }">
            <div class="text-center" v-if="row.parentId">
              <Tag
                type="primary"
                size="small"
                effect="plain"
                class="cursor-pointer"
                @click="handleLeader(row, '1')"
              >
                {{ Profile.userNicknameMap[row.parentId] || '-' }}
              </Tag>
            </div>
            <div class="text-center" v-else>
              <Tag
                type="info"
                size="small"
                effect="plain"
                class="cursor-pointer"
                @click="handleLeader(row, '1')"
              >
                -
              </Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="buParentId" title="上级领导(业务)" width="120">
          <template #default="{ row }">
            <div class="text-center" v-if="row.buParentId">
              <Tag
                type="primary"
                size="small"
                effect="plain"
                class="cursor-pointer"
                @click="handleLeader(row, '2')"
              >
                {{ Profile.userNicknameMap[row.buParentId] || '-' }}
              </Tag>
            </div>
            <div class="text-center" v-else>
              <Tag
                type="info"
                size="small"
                effect="plain"
                class="cursor-pointer"
                @click="handleLeader(row, '2')"
              >
                -
              </Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="position" title="职位">
          <template #default="{ row }">
            <div class="text-center" v-if="row.position">
              <Tag type="success" size="small">轨道工程师</Tag>
            </div>
            <div v-else class="text-center">-</div>
          </template>
        </vxe-column>
        <vxe-column field="idNumber" title="身份证号" />
        <vxe-column field="hireDate" title="入职时间" />
        <vxe-column field="_contractType" title="合同类型" />
        <vxe-column field="employeeType" title="员工类型">
          <template #default="{ row }">
            <div class="text-center">
              <Tag
                :type="row._employeeType == '全职' ? 'primary' : 'warning'"
                v-if="row._employeeType"
                size="small"
              >
                {{ row._employeeType }}
              </Tag>
              <span v-else>-</span>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="officeStatus" title="在职状态">
          <template #default="{ row }">
            <div class="text-center">
              <Tag type="danger" v-if="row.officeStatus == 2" size="small">
                离职
              </Tag>
              <Tag type="success" v-else size="small">在职</Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="action" title="操作" width="100">
          <template #default="{ row }">
            <div class="text-center">
              <Button
                size="small"
                type="info"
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
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <UserSelect
      v-model:visible="showLeaderSelect"
      :height="height - 40"
      class="w-[250px]"
      :options="Profile.userSelect"
      :is-mobile="false"
      :model-value="leaderId"
      :show-confirm="true"
      @confirm="handleLeaderConfirm"
    />

    <AddUserProfileDialog
      v-model:visible="addUserProfileDialogVisible"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { onMounted, reactive, ref, watch } from 'vue'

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
  UserSelect,
} from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import { getUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import {
  changeUserStatusApi,
  forceLogoutApi,
  getUserList,
} from '@/api/sat-basic/UserModel'
import { userLeaderIdApi } from '@/api/userProfile'
import { useAppStore } from '@/store/modules/app'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import { ContractTypeOptions, EmployeeTypeOptions } from '../enum'
import AddUserProfileDialog from './AddUserProfileDialog.vue'
import DeptSelect from './DeptSelect.vue'

const loading = ref(false)
const search = reactive({
  name: '',
  role: '',
  status: '',
})

const addUserProfileDialogVisible = ref(false)
const showLeaderSelect = ref(false)
const Profile = useProfileStore()

const userProfileContainer = ref<any>(null)
const { height } = useElementSize(userProfileContainer)

const app = useAppStore()
const User = useUserStore()

const handleAddUserProfile = () => {
  addUserProfileDialogVisible.value = true
}

const handleEdit = (row: any) => {
  eventbus.$emit('editUserProfile', row.userExt || { userId: row.id })
}

const list = ref([{}])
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

const statusTypes = ref([
  {
    label: '在职状态',
    value: 0,
  },
  {
    label: '离职状态',
    value: 2,
  },
])

const Table = ref()

watch(
  [() => app.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

const tableData = ref<getUserListRES[]>([])
const getList = async () => {
  if (loading.value) {
    return
  }

  loading.value = true

  try {
    const res = await getUserList({
      // @ts-ignore
      role: search.role || null,
      // @ts-ignore
      officeStatus: search.status,
      queryKey: search.name,
      deptId: search.name ? '' : User.currentDept,
    })

    tableData.value = res.info.map((item) => {
      const data: any = {
        ...item,
        parentId: item.parentId || '',
        buParentId: item.buParentId || '',
      }

      if (item.userExt && typeof item.userExt === 'object') {
        Object.keys(item.userExt).forEach((key) => {
          if (key != 'id') {
            // @ts-ignore
            data[key] = item.userExt[key]
          }

          if (key === 'contractType') {
            // @ts-ignore
            data['_contractType'] = getContractType(item.userExt[key])
          }
          if (key === 'employeeType') {
            // @ts-ignore
            data['_employeeType'] = getEmployeeType(item.userExt[key])
          }
        })
      }

      return data
    })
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
  return names[names.length - 1] || '-'
}

const getContractType = (contractType: string) => {
  return ContractTypeOptions.find((i) => i.value == contractType)?.label || '-'
}

const getEmployeeType = (employeeType: string) => {
  return EmployeeTypeOptions.find((i) => i.value == employeeType)?.label || '-'
}

const currentUserId = ref('')
const setParenType = ref<'1' | '2'>('1')
const handleLeader = (row: any, type: '1' | '2') => {
  setParenType.value = type
  currentUserId.value = row.id
  if (type === '1') {
    leaderId.value = row.parentId
  } else {
    leaderId.value = row.buParentId
  }
  showLeaderSelect.value = true
}

const leaderId = ref('')

const handleLeaderConfirm = async (value: any) => {
  if (!value) {
    return
  }

  try {
    const data = {
      userId: currentUserId.value,
    }

    if (setParenType.value === '1') {
      // @ts-ignore
      data.parentId = value
    } else {
      // @ts-ignore
      data.buParentId = value
    }

    const res = await userLeaderIdApi(data)
    if (res.status) {
      ElMessage.success('设置成功')
      getList()
    }
  } catch (error) {
    console.log(error)
  }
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

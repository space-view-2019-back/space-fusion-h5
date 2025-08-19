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
          <div class="pl-[12px]">员工列表</div>
          <div>
            <CustomTag
              size="small"
              customType="info"
              class="mr-[8px] !h-[24px] cursor-pointer"
              @click="handleAddUserProfile"
              :padding="8"
            >
              <span class="ml-[5px]">新增员工</span>
            </CustomTag>

            <CustomTag
              size="small"
              customType="info"
              class="mr-[8px] !h-[24px] cursor-pointer"
              :padding="8"
              @click="handleBatchImport"
            >
              <span class="ml-[5px]">批量新增员工</span>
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
            :height="height - 60"
            :scroll-y="{ enabled: true, gt: 0 }"
            :row-config="{ isHover: true }"
            :auto-resize="false"
            :loading="loading"
            ref="Table"
            align="center"
            border="none"
            show-overflow
            :export-config="exportConfig"
          >
            <vxe-column type="seq" width="50" fixed="left" />
            <vxe-column
              field="nickname"
              title="姓名"
              width="130"
              fixed="left"
              :filters="nickNameOptions"
              :filter-method="filterNickMethod"
              :filter-recover-method="filterNicknameRecoverMethod"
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
            <vxe-column field="deptId" title="部门" min-width="150">
              <template #default="{ row }">
                <div class="text-center">
                  <div>{{ getDeptName(row) }}</div>
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="position"
              title="职位"
              width="150"
              :filters="positionOptions"
              :filter-method="filterPositionMethod"
              :filter-recover-method="filterPositionRecoverMethod"
            >
              <template #default="{ row }">
                <div class="text-center" v-if="row.position">
                  {{ row.position }}
                </div>
                <div v-else class="text-center">-</div>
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
            <vxe-column
              field="birthday"
              title="出生日期"
              sortable
              min-width="200"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ getBirthDate(row) || '-' }}
                  <CustomTag
                    v-if="getBirthDate(row)"
                    type="primary"
                    :padding="10"
                    class="ml-[12px]"
                  >
                    {{ getAge(row) }}
                  </CustomTag>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="_tenurePeriod"
              title="入职信息"
              sortable
              width="150"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ getHireDate(row) || '-' }}

                  <CustomTag
                    v-if="getHireDate(row)"
                    customType="success"
                    :padding="10"
                    class="ml-[12px]"
                  >
                    {{ getWorkYears(row) }}
                  </CustomTag>
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="officeStatus"
              title="在职状态"
              :filters="nameOptions"
              :filter-multiple="false"
              width="100"
            >
              <template #default="{ row }">
                <div class="text-center">
                  <CustomTag
                    customType="warning"
                    v-if="row.officeStatus == 2"
                    size="small"
                  >
                    离职
                  </CustomTag>
                  <CustomTag customType="primary" v-else size="small">
                    在职
                  </CustomTag>
                </div>
              </template>

              <!-- <template #header="{ $panel, column }">
                <div>
                  <SelectV2
                    :options="nameOptions"
                    v-model="selectMap.age"
                    filterable
                    clearable
                    :automatic-dropdown="true"
                    :show-arrow="false"
                  />
                </div>
              </template> -->
            </vxe-column>

            <vxe-column
              field="nativePlace"
              title="籍贯"
              width="150"
              :filters="nativePlaceOptions"
              :filter-method="filterMethod"
              :filter-recover-method="filterRecoverMethod"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.nativePlace || '-' }}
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

            <vxe-column
              field="gender"
              title="性别"
              width="100"
              :filters="genderOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  <CustomTag
                    :customType="row.gender == 0 ? 'primary' : 'warning'"
                  >
                    {{ row.gender == 0 ? '男' : '女' }}
                  </CustomTag>
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="ethnicity"
              title="民族"
              width="100"
              :filters="ethnicOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.ethnicity || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="birthplace" title="出生地" width="100">
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.birthplace || '-' }}
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="householdRegistration"
              title="户口所有地"
              width="200"
            />
            <vxe-column
              field="maritalStatus"
              title="婚否"
              width="100"
              :filters="maritalStatusOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.maritalStatus || '-' }}
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="politicalStatus"
              title="政治面貌"
              width="100"
              :filters="politicalStatusOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.politicalStatus || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="partyJoinDate" title="入党时间" width="100">
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.partyJoinDate || '-' }}
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="_highestEducation"
              title="最高学历"
              width="100"
              sortable
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.highestEducation || '-' }}
                </div>
              </template>
            </vxe-column>

            <vxe-column field="tenurePeriod" title="任职时间" width="100">
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.tenurePeriod || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="workStartDate" title="参与工作时间" width="120">
              <template #default="{ row }">
                <div class="text-center">
                  {{ getWorkStartDate(row.workStartDate) || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="professionalTitle" title="工作年限" width="100">
              <template #default="{ row }">
                <div class="text-center">
                  {{ getWorkYearsChange(row.workStartDate) || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="professionalTitle"
              title="职称"
              width="100"
              :filters="professionalTitleOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.professionalTitle || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="titleCategory"
              title="职称类别"
              width="100"
              :filters="titleCategoryOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.titleCategory || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="titleSeries"
              title="职称系列"
              width="100"
              :filters="titleSeriesOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.titleSeries || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="titleEvalDate" title="职称评定时间" width="120">
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.titleEvalDate || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="joinCompanyDate"
              title="入公司时间"
              width="140"
              sortable
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.joinCompanyDate || '-' }}
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="contractType"
              title="用工方式"
              width="140"
              sortable
              :filters="ContractTypeOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row._contractType }}
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="personnelCategory1"
              title="人员类别1"
              width="150"
              :filters="personnelCategory1Options"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.personnelCategory1 || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="personnelCategory2"
              title="人员类别2"
              width="200"
              :filters="personnelCategory2Options"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.personnelCategory2 || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="personnelCategory"
              title="人员类别3"
              width="150"
              :filters="personnelCategory3Options"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.personnelCategory || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="specialFlag"
              title="特殊项标识"
              width="150"
              :filters="specialIdentifierOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.specialFlag || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="specificCategory"
              title="分类标签"
              width="150"
              :filters="classificationTagOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.specificCategory || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="technicalLevel"
              title="技术级别"
              width="150"
              :filters="technicalLevelOptions"
              :filter-multiple="false"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.technicalLevel || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="contractStartDate"
              title="合同起始时间"
              width="150"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.contractStartDate || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="contractEndDate"
              title="合同终止时间"
              width="150"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.contractEndDate || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column
              field="contractSignCount"
              title="合同签订次数"
              width="150"
            >
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.contractSignCount || '-' }}
                </div>
              </template>
            </vxe-column>

            <vxe-column field="mobile" title="联系电话" width="150">
              <template #default="{ row }">
                <div @click="handleCopy(row.mobile)">
                  {{ row.mobile || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="landline" title="座机" width="100">
              <template #default="{ row }">
                <div class="text-center">
                  {{ row.landline || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="_attachmentList" title="附件数" width="150">
              <template #default="{ row }">
                <div class="text-center">
                  {{ row._attachmentList || '-' }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="action" title="操作" width="100" fixed="right">
              <template #default="{ row }">
                <div class="text-center">
                  <Button
                    size="small"
                    type="primary"
                    class="!p-[5px]"
                    @click="handleEdit(row)"
                  >
                    <span class="text-xs">详情</span>
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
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

    <UserProfileBatchImport
      v-model:visible="batchImportDialogVisible"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'
import VXETable from 'vxe-table'

import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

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
  VxeTableSearch,
} from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'
import CustomTag from '@/components/CustomTag.vue'

import { getUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import {
  changeUserStatusApi,
  forceLogoutApi,
  getUserListV2,
} from '@/api/sat-basic/UserModel'
import { userLeaderIdApi } from '@/api/userProfile'
import { useAppStore } from '@/store/modules/app'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import {
  classificationTagOptions,
  ContractTypeOptions,
  educationValue,
  ethnicOptions,
  maritalStatusOptions,
  personnelCategory1Options,
  personnelCategory2Options,
  personnelCategory3Options,
  politicalStatusOptions,
  professionalTitleOptions,
  specialIdentifierOptions,
  technicalLevelOptions,
  titleCategoryOptions,
  titleSeriesOptions,
} from '../enum'
import AddUserProfileDialog from './AddUserProfileDialog.vue'
import DeptSelect from './DeptSelect.vue'
import UserProfileBatchImport from './UserProfileBatchImport.vue'

const loading = ref(false)
const search = reactive({
  name: '',
  role: '',
})

const searchOptions = ref<any>([
  {
    type: 'input',
    label: '姓名',
    value: 'name',
  },
])

const nameOptions = ref([
  { label: '在职', value: 0 },
  { label: '离职', value: 2 },
])

const genderOptions = ref([
  { label: '男', value: 0 },
  { label: '女', value: 1 },
])

const list = ref<any>([])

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

const addUserProfileDialogVisible = ref(false)
const batchImportDialogVisible = ref(false)
const showLeaderSelect = ref(false)
const Profile = useProfileStore()

const userProfileContainer = ref<any>(null)
const { height } = useElementSize(userProfileContainer)

const app = useAppStore()
const User = useUserStore()

const handleAddUserProfile = () => {
  addUserProfileDialogVisible.value = true
}

const handleBatchImport = () => {
  batchImportDialogVisible.value = true
}

const nativePlaceOptions = ref<any>([{ data: '' }])
const filterMethod: any = ({ option, row, column }: any) => {
  if (!option.data) {
    return true
  }

  if (PinyinMatch.match(row[column.field], option.data)) {
    return true
  }

  return false
}

const filterRecoverMethod: any = ({ option }: any) => {
  // 如果是自定义筛选模板，当为点击确认时，该选项将被恢复为默认值
  option.data = ''
}

const handleEdit = (row: any) => {
  let data: any = {}

  if (row.userInfo) {
    data = {
      ...row.userInfo,
      parentId: row.parentId,
      buParentId: row.buParentId,
      jobPosition: row.userInfo.jobPosition || row.position,
      mobile: row.mobile,
      userInfoEduList: row.userInfoEduList || [],
      nickname: row.nickname,
      contractEndDate: row.contractEndDate,
      contractSignCount: row.contractSignCount,
      contractStartDate: row.contractStartDate,
      joinCompanyDate: row.joinCompanyDate,
      contractType: row.contractType,
      _contractType: row._contractType,
    }
  } else {
    data = {
      userId: row.id,
      jobPosition: row.position,
      mobile: row.mobile,
      nickname: row.nickname,
      parentId: row.parentId,
      buParentId: row.buParentId,
    }
  }
  eventbus.$emit('editUserProfile', data)
}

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

const Table = ref()

watch(
  [() => app.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

const getWorkStartDate = (value: string) => {
  if (value) {
    return dayjs(value).format('YYYY-MM')
  }
  return ''
}

const getWorkYearsChange = (value: string) => {
  if (value) {
    // 要求精确到小数 一位小数, 小数为0则不显示 大于0则显示
    const years = dayjs().diff(dayjs(value), 'year', true)
    return (
      `${years % 1 === 0 ? years : years.toFixed(1)}`.replace('.0', '') + '年'
    )
  }

  return ''
}

const tableData = ref<getUserListRES[]>([])
const getList = async () => {
  if (loading.value) {
    return
  }

  loading.value = true

  try {
    const res = await getUserListV2({
      deptId: search.name ? '' : User.currentDept,
    })

    tableData.value = res.info.map((item: any) => {
      let data: any = {
        ...item,
        parentId: item.parentId || '',
        buParentId: item.buParentId || '',
        householdRegistration: '-',
        _officeStatus: item.officeStatus == 2 ? '离职' : '在职',
        _tenurePeriod: 0,
        contractType: String(item.contractType),

        _highestEducation: item.highestEducation
          ? educationValue.findIndex((i) => i == item.highestEducation)
          : -1,
        _contractType:
          ContractTypeOptions.find((i) => i.value == item.contractType)
            ?.label || '-',
      }

      if (item.userInfo) {
        data = {
          ...data,
          ...item.userInfo,
          _tenurePeriod: item.userInfo.tenurePeriod
            ? new Date(item.userInfo.tenurePeriod).getTime()
            : 0,
          householdRegistration:
            item.userInfo.householdRegistration?.trim() || '-',
          _attachmentList: item.userInfo.attachments
            ? JSON.parse(item.userInfo.attachments).length
            : 0,
        }
        if (item.userInfo.idCardInfoVo) {
          data.birthday = item.userInfo.idCardInfoVo.birthday
          data.age = item.userInfo.idCardInfoVo.age
        }
        if (item.userInfo.tenurePeriod) {
          data.tenurePeriod = item.userInfo.tenurePeriod
        }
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
  const dept = Profile.deptListMap[row.deptId]
  return dept?.deptName || '-'
}

const getBirthDate = (row: any) => {
  if (row.userInfo) {
    if (row.userInfo.idCardInfoVo) {
      return row.userInfo.idCardInfoVo.birthday
    }
  }

  return ''
}

const getAge = (row: any) => {
  if (row.userInfo) {
    if (row.userInfo.idCardInfoVo) {
      return row.userInfo.idCardInfoVo.age
    }
  }
  return ''
}

const getHireDate = (row: any) => {
  if (row.userInfo) {
    return row.userInfo.tenurePeriod
  }

  return ''
}

const getWorkYears = (row: any) => {
  if (row.userInfo) {
    // 要求精确到小数 一位小数, 小数为0则不显示 大于0则显示
    const years = dayjs().diff(dayjs(row.userInfo.tenurePeriod), 'year', true)
    return (
      `${years % 1 === 0 ? years : years.toFixed(1)}`.replace('.0', '') + '年'
    )
  }

  return ''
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

const exportConfig = reactive<any>({
  filename: `导出文件名${Date.now()}`,
  sheetName: `导出标题${Date.now()}`,
})
const handleExport = () => {
  const $table = Table.value
  if ($table) {
    $table.openExport()
  }
}

const handleCopy = (value: string) => {
  try {
    // 创建一个临时的input元素
    const input = document.createElement('input')
    input.value = value
    document.body.appendChild(input)

    // 选择文本并复制
    input.select()
    input.setSelectionRange(0, 99999) // 兼容移动端
    document.execCommand('copy')

    // 清理临时元素
    document.body.removeChild(input)

    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.warning('复制失败')
  }
}

const positionOptions = ref<any>([{ data: '' }])

const filterPositionRecoverMethod: any = ({ option }: any) => {
  // 如果是自定义筛选模板，当为点击确认时，该选项将被恢复为默认值
  option.data = ''
}
const filterPositionMethod: any = ({ option, row }: any) => {
  if (!option.data) {
    return true
  }

  if (PinyinMatch.match(row.position, option.data)) {
    return true
  }

  return false
}

eventbus.$on('refreshUserProfile', () => {
  getList()
})

onMounted(() => {
  getList()
})

onBeforeUnmount(() => {
  eventbus.$off('refreshUserProfile')
})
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
    background-color: var(--fill-dark) !important;
    border-bottom: 1px solid var(--border-dark);
  }
  .vxe-header--gutter {
    background-color: var(--fill-dark) !important;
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
}

// 表格滚动条样式
:deep(.vxe-table--body-wrapper) {
  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--text-placeholder) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
  }
}
</style>

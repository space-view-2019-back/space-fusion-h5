<template>
  <Form
    ref="formRef"
    :model="form"
    :rules="rules"
    label-width="150px"
    label-position="left"
    v-auto-animate
    :autoItemWidth="true"
    require-asterisk-position="left"
    class="h-full pl-[20px]"
    :scrollToError="true"
    :scroll-into-view-options="{
      block: 'center',
      behavior: 'smooth',
    }"
  >
    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      基本身份信息
    </div>
    <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.userId"
          showType="dialog"
          prop="userId"
          form-type=""
          label="姓名"
          placeholder="请选择员工"
          required
          :options="Profile.userSelect"
          :userNicknameMap="Profile.userNicknameMap"
          label-position="top"
          :inputFullWidth="true"
        >
          <UserSelectSearch
            v-model="form.userId"
            :options="Profile.userSelect"
            :Base="{ ...Profile, userListAllMap: Profile.userNicknameMap }"
            :userDialogTitle="`员工`"
            :inputFull="true"
            :leftBorderRadius="true"
            :disabled="Boolean(form.showType == 'edit')"
            :class="form.showType == 'edit' ? '' : '!bg-(--user-select-bg)'"
          />
        </CustomFormItem>
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.idNumber"
          showType="dialog"
          prop="idNumber"
          form-type="input"
          label="身份证号码"
          placeholder="请输入身份证号码"
          label-position="top"
          :inputFullWidth="true"
          @change="handleIdNumberChange"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          :value="
            genderOptions.find((item) => item.value == form.gender)?.label
          "
          showType="dialog"
          prop="gender"
          form-type="input"
          label="性别"
          placeholder="请选择性别"
          disabled
          :options="genderOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.birthDate"
          showType="dialog"
          prop="birthDate"
          form-type="datePicker"
          label="出生日期"
          placeholder="出生日期"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.age"
          showType="dialog"
          prop="age"
          form-type="input"
          label="年龄"
          placeholder="年龄"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.ethnicity"
          showType="dialog"
          prop="ethnicity"
          form-type="select"
          label="民族"
          allow-create
          filterable
          placeholder="请选择民族"
          label-position="top"
          :inputFullWidth="true"
          :options="ethnicOptions"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.nativePlace"
          showType="dialog"
          prop="nativePlace"
          form-type="input"
          label="籍贯"
          placeholder="请输入籍贯"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.birthplace"
          showType="dialog"
          prop="birthplace"
          form-type="input"
          label="出生地"
          placeholder="请输入出生地"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.householdRegistration"
          showType="dialog"
          prop="householdRegistration"
          form-type="input"
          label="户口所在地"
          placeholder="请输入户口所在地"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.maritalStatus"
          showType="dialog"
          prop="maritalStatus"
          form-type="select"
          label="婚否"
          allow-create
          filterable
          placeholder="请选择婚否"
          :options="maritalStatusOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
    </div>

    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      政治与社会背景
    </div>
    <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.politicalStatus"
          showType="dialog"
          prop="politicalStatus"
          form-type="select"
          label="政治面貌"
          allow-create
          filterable
          placeholder="请选择政治面貌"
          :options="politicalStatusOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.partyJoinDate"
          showType="dialog"
          prop="partyJoinDate"
          form-type="datePicker"
          label="入党时间"
          placeholder="请选择入党时间"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
    </div>

    <!-- 教育背景 -->
    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      教育背景
    </div>
    <div class="school-table mt-[24px] pl-[8px]">
      <!-- 添加按钮 -->
      <div class="mb-[16px] flex justify-end">
        <Button @click="addEducationRecord">添加教育经历</Button>
      </div>

      <vxe-table
        ref="educationTableRef"
        :data="form.userInfoEduList"
        border
        stripe
        round
        class="education-table"
        height="400"
        :row-config="{ isHover: true }"
        :column-config="{ resizable: true }"
        :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }"
      >
        <!-- 学校列 -->
        <vxe-column
          field="school"
          title="学校"
          min-width="200"
          align="center"
          header-align="center"
          :edit-render="{ autofocus: '.vxe-school-input input' }"
        >
          <template #edit="{ row }">
            <!-- 默认编辑器 -->
            <Input
              v-model="row.school"
              placeholder="请输入专业"
              class="vxe-school-input"
            />
          </template>

          <template #default="{ row }">
            <div>
              {{ row.school || '请输入学校名称' }}
            </div>
          </template>
        </vxe-column>

        <!-- 学位列 -->
        <vxe-column
          field="degree"
          title="学位"
          min-width="100"
          align="center"
          header-align="center"
          :edit-render="{}"
        >
          <template #edit="{ row }">
            <!-- 默认编辑器 -->
            <SelectV2
              v-model="row.degree"
              :options="degreeOptions"
              placeholder="请选择学位"
            />
          </template>

          <template #default="{ row }">
            <div>
              {{ row.degree || '请选择学位' }}
            </div>
          </template>
        </vxe-column>

        <!-- 学历列 -->
        <vxe-column
          field="education"
          title="学历"
          min-width="100"
          align="center"
          header-align="center"
          :edit-render="{}"
        >
          <template #edit="{ row }">
            <!-- 默认编辑器 -->
            <SelectV2
              v-model="row.education"
              :options="educationOptions"
              placeholder="请选择学历"
            />
          </template>

          <template #default="{ row }">
            <div>
              {{ row.education || '请选择学历' }}
            </div>
          </template>
        </vxe-column>

        <!-- 专业列 -->
        <vxe-column
          field="major"
          title="专业"
          min-width="100"
          align="center"
          header-align="center"
          :edit-render="{ autofocus: '.vxe-major-input input' }"
        >
          <template #edit="{ row }">
            <!-- 默认编辑器 -->
            <Input
              v-model="row.major"
              placeholder="请输入专业"
              class="vxe-major-input"
            />
          </template>

          <template #default="{ row }">
            <div>
              {{ row.major || '请输入专业' }}
            </div>
          </template>
        </vxe-column>

        <!-- 毕业时间列 -->
        <vxe-column
          field="gradDate"
          title="毕业时间"
          min-width="140"
          align="center"
          header-align="center"
          :edit-render="{ autofocus: '.vxe-gradDate-select' }"
        >
          <template #edit="{ row }">
            <DatePicker
              v-model="row.gradDate"
              type="date"
              style="width: 100%"
              placeholder="请选择毕业时间"
            />
          </template>

          <template #default="{ row }">
            <div>
              {{ row.gradDate || '请选择毕业时间' }}
            </div>
          </template>
        </vxe-column>

        <!-- 操作列 -->
        <vxe-column
          title="操作"
          width="50"
          align="center"
          header-align="center"
          fixed="right"
        >
          <template #default="{ row }">
            <!-- <VxeButton
              type="text"
              status="danger"
              icon="vxe-icon-delete"
              @click="removeEducationRecord(row)"
              class="!p-[4px] !text-[14px] !text-(--danger-color) hover:!text-(--danger-color-hover)"
              title="删除"
            ></VxeButton> -->

            <Button
              type="danger"
              :icon="Delete"
              circle
              text
              size="small"
              class="!pr-0 !pl-[4px]"
              @click="removeEducationRecord(row)"
            />
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <!-- 工作与职称信息 -->
    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      工作与职称信息
    </div>
    <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.jobPosition"
          showType="dialog"
          prop="jobPosition"
          form-type="input"
          label="岗位"
          placeholder="请输入岗位"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.tenurePeriod"
          showType="dialog"
          prop="tenurePeriod"
          form-type="datePicker"
          label="任职时间"
          placeholder="请选择任职时间"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.workStartDate"
          showType="dialog"
          prop="workStartDate"
          form-type="datePicker"
          label="参加工作时间"
          placeholder="请选择参加工作时间"
          valueFormat="YYYY-MM"
          format="YYYY-MM"
          label-position="top"
          :inputFullWidth="true"
          @change="handleWorkYearsChange"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.workYears"
          showType="dialog"
          prop="workYears"
          form-type="input"
          label="工作年限"
          placeholder="工作年限"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.professionalTitle"
          showType="dialog"
          prop="professionalTitle"
          form-type="select"
          label="职称"
          allow-create
          filterable
          placeholder="请选择职称"
          :options="professionalTitleOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.titleCategory"
          showType="dialog"
          prop="titleCategory"
          form-type="select"
          label="职称类别"
          allow-create
          filterable
          placeholder="请选择职称类别"
          :options="titleCategoryOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.titleSeries"
          showType="dialog"
          prop="titleSeries"
          form-type="select"
          label="职称系列"
          allow-create
          filterable
          placeholder="请选择职称系列"
          :options="titleSeriesOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.titleEvalDate"
          showType="dialog"
          prop="titleEvalDate"
          form-type="datePicker"
          label="职称评定时间"
          placeholder="请选择职称评定时间"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
    </div>

    <!-- 公司人事信息 -->
    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      公司人事信息
    </div>
    <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.joinCompanyDate"
          showType="dialog"
          prop="joinCompanyDate"
          form-type="datePicker"
          label="入公司时间"
          placeholder="入公司时间"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form._contractType"
          showType="dialog"
          prop="_contractType"
          form-type="input"
          label="用工方式"
          placeholder="用工方式"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.personnelCategory1"
          showType="dialog"
          prop="personnelCategory1"
          form-type="select"
          label="人员类别1"
          allow-create
          filterable
          placeholder="请选择人员类别1"
          :options="personnelCategory1Options"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.personnelCategory2"
          showType="dialog"
          prop="personnelCategory2"
          form-type="select"
          label="人员类别2"
          allow-create
          filterable
          placeholder="请选择人员类别2"
          :options="personnelCategory2Options"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.personnelCategory"
          showType="dialog"
          prop="personnelCategory"
          form-type="select"
          label="人员类别3"
          allow-create
          filterable
          placeholder="请选择人员类别3"
          :options="personnelCategory3Options"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.specialFlag"
          showType="dialog"
          prop="specialFlag"
          form-type="select"
          label="特殊项标识"
          allow-create
          filterable
          placeholder="请选择特殊项标识"
          :options="specialIdentifierOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.specificCategory"
          showType="dialog"
          prop="specificCategory"
          form-type="select"
          label="分类标签"
          allow-create
          filterable
          placeholder="请选择分类标签"
          :options="classificationTagOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.technicalLevel"
          showType="dialog"
          prop="technicalLevel"
          form-type="select"
          label="技术级别"
          allow-create
          filterable
          placeholder="请选择技术级别"
          :options="technicalLevelOptions"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
    </div>

    <!-- 合同信息 -->
    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      合同信息
    </div>
    <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.contractStartDate"
          showType="dialog"
          prop="contractStartDate"
          form-type="datePicker"
          label="合同起始时间"
          placeholder="合同起始时间"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.contractEndDate"
          showType="dialog"
          prop="contractEndDate"
          form-type="datePicker"
          label="合同终止时间"
          placeholder="合同终止时间"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.contractSignCount"
          showType="dialog"
          prop="contractSignCount"
          form-type="input"
          label="合同签订次数"
          placeholder="合同签订次数"
          disabled
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
    </div>

    <!-- 联系方式 -->
    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      联系方式
    </div>
    <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.mobile"
          showType="dialog"
          prop="mobile"
          form-type="input"
          label="联系电话"
          placeholder="请输入联系电话"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>

      <div :class="fromClass">
        <CustomFormItem
          v-model="form.landline"
          showType="dialog"
          prop="landline"
          form-type="input"
          label="座机"
          placeholder="请输入座机号码"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
    </div>
  </Form>
</template>

<script setup lang="ts">
import { Delete } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import {
  computed,
  defineEmits,
  defineExpose,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  DatePicker,
  Form,
  Input,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

import { useAppStore } from '@/store'
import { useProfileStore } from '@/store/modules/profile'

import {
  classificationTagOptions,
  ContractType,
  ContractTypeOptions,
  degreeOptions,
  educationOptions,
  EmployeeType,
  EmployeeTypeOptions,
  ethnicOptions,
  genderOptions,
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
} from '../../enum'

const props = defineProps<{
  currentUser: any
}>()

const form = ref({
  id: 0,
  userId: 0, // 主键ID

  // 基本身份信息
  name: '', // 姓名（从身份证读取）
  idNumber: '', // 身份证号码
  gender: '', // 性别（从身份证读取）
  birthDate: '', // 出生日期（从身份证读取）
  age: '', // 年龄（从身份证读取）
  ethnicity: '', // 民族
  nativePlace: '', // 籍贯
  birthplace: '', // 出生地
  householdRegistration: '', // 户口所在地
  maritalStatus: '', // 婚否

  // 政治与社会背景
  politicalStatus: '', // 政治面貌
  partyJoinDate: '', // 入党时间

  // 教育背景 - 改为数组形式
  userInfoEduList: [] as Array<{
    id: number | string
    school: string
    degree: string
    education: string
    major: string
    gradDate: string
    userId: number | string
  }>, // 教育背景列表

  // 工作与职称信息
  jobPosition: '', // 岗位
  tenurePeriod: '', // 任职时间
  workStartDate: '', // 参加工作时间
  workYears: '', // 工作年限（计算得出）
  professionalTitle: '', // 职称
  titleCategory: '', // 职称类别
  titleSeries: '', // 职称系列
  titleEvalDate: '', // 职称评定时间

  // 公司人事信息
  joinCompanyDate: '', // 入公司时间（从合同读取）
  employmentType: '', // 用工方式（从合同读取）
  personnelCategory1: '', // 人员类别1
  personnelCategory2: '', // 人员类别2
  personnelCategory: '', // 人员类别3
  specialFlag: '', // 特殊项标识
  specificCategory: '', // 分类标签
  technicalLevel: '', // 技术级别

  // 合同信息
  contractStartDate: '', // 合同起始时间（从合同读取）
  contractEndDate: '', // 合同终止时间（从合同读取）
  contractSignCount: '', // 合同签订次数（从合同读取）

  // 联系方式
  mobile: '', // 联系电话
  landline: '', // 座机

  // 原有字段保留
  hireDate: '',
  showType: 'add',
  _contractType: ContractType.CONTRACT_LABOR,
  employeeType: EmployeeType.FULL_TIME,
})

// 自动计算 性别、出生日期、年龄
const handleIdNumberChange = (value: string) => {
  if (value && value.length === 18) {
    form.value.gender = Number(value[16]) % 2 == 0 ? '1' : '0'
    form.value.birthDate = dayjs(value.slice(6, 14)).format('YYYY-MM-DD')
    form.value.age = String(dayjs().diff(dayjs(value.slice(6, 14)), 'year'))
  }
}

// 自动计算 工作年限
const handleWorkYearsChange = (value: string) => {
  if (value) {
    // 要求精确到小数 一位小数, 小数为0则不显示 大于0则显示
    const years = dayjs().diff(dayjs(value), 'year', true)
    form.value.workYears =
      `${years % 1 === 0 ? years : years.toFixed(1)}`.replace('.0', '')
  }

  return ''
}

watch(
  [() => props.currentUser],
  () => {
    if (props.currentUser) {
      console.log('watch')

      form.value = {
        ...form.value,
        ...props.currentUser,
      }

      handleIdNumberChange(form.value.idNumber)
      handleWorkYearsChange(form.value.workStartDate)
    }
  },
  {
    immediate: true,
  }
)

const emit = defineEmits(['updateUser'])
watch(
  [() => form.value],
  () => {
    emit('updateUser', form.value)
  },
  {
    immediate: true,
    deep: true,
  }
)

const Profile = useProfileStore()
const appStore = useAppStore()

// 表格引用
const educationTableRef = ref<any>(null)

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[12px]'
})

const rules = ref({
  // 基本身份信息
  userId: [{ required: true, message: '请选择员工', trigger: 'blur' }],
})

// 教育背景表格操作方法
const addEducationRecord = () => {
  form.value.userInfoEduList.push({
    id: 'row' + Date.now(), // 临时ID
    school: '', // 学校
    degree: '', // 学历
    education: '', // 学位
    major: '', // 专业
    gradDate: '',
    userId: form.value.userId,
  })
}

const removeEducationRecord = (row: any) => {
  const index = form.value.userInfoEduList.findIndex(
    (item) => item.id === row.id
  )
  if (index > -1) {
    form.value.userInfoEduList.splice(index, 1)
  }
}

// 编辑相关事件处理
const currentEditInfo = ref<{ row: any; column: any } | null>(null) // 当前编辑信息

const resetForm = () => {
  form.value = {
    id: 0, // 主键ID
    userId: 0, // 用户ID

    // 基本身份信息
    name: '',
    idNumber: '',
    gender: '',
    birthDate: '',
    age: '',
    ethnicity: '',
    nativePlace: '',
    birthplace: '',
    householdRegistration: '',
    maritalStatus: '',

    // 政治与社会背景
    politicalStatus: '',
    partyJoinDate: '',

    // 教育背景 - 改为数组形式
    userInfoEduList: [],

    // 工作与职称信息
    jobPosition: '',
    tenurePeriod: '',
    workStartDate: '',
    workYears: '',
    professionalTitle: '',
    titleCategory: '',
    titleSeries: '',
    titleEvalDate: '',

    // 公司人事信息
    joinCompanyDate: '',
    employmentType: '',
    personnelCategory1: '',
    personnelCategory2: '',
    personnelCategory: '',
    specialFlag: '',
    specificCategory: '',
    technicalLevel: '',

    // 合同信息
    contractStartDate: '',
    contractEndDate: '',
    contractSignCount: '',

    // 联系方式
    mobile: '',
    landline: '',

    // 原有字段保留
    hireDate: '',
    showType: 'add',
    _contractType: ContractType.CONTRACT_LABOR,
    employeeType: EmployeeType.FULL_TIME,
  }
}

defineExpose({
  resetForm,
})
</script>

<style scoped lang="scss">
// 教育背景表格样式
:deep(.education-table) {
  .vxe-table {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .vxe-header--column {
      background: #fafafa;
      font-weight: 600;
      color: var(--text-primary);
      border-bottom: 2px solid #e8e8e8;
    }

    .vxe-body--row {
      transition: all 0.2s ease;

      &:hover {
        background: #f8f9ff !important;
      }

      .vxe-body--column {
        border-right: 1px solid #f0f0f0;
        padding: 12px 8px;

        &.col--edit {
          background: #fff9f0;
          border: 2px solid var(--primary-color);
          border-radius: 4px;
        }
      }
    }

    .vxe-table--stripe .vxe-body--row:nth-child(2n) {
      background: #fafbfc;
    }

    // 编辑器样式
    .vxe-input,
    .vxe-select {
      border: none;
      background: transparent;
      font-size: 14px;

      &:focus {
        border: none;
        box-shadow: none;
      }
    }

    .vxe-select--panel {
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
  }
}

// 按钮样式优化
:deep(.vxe-button) {
  &.type--primary {
    background: var(--primary-color);
    border-color: var(--primary-color);
    border-radius: 6px;
    font-weight: 500;
    transition: all 0.2s ease;

    &:hover {
      background: var(--primary-color-hover);
      border-color: var(--primary-color-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }
  }

  &.type--text {
    &.status--danger {
      color: #ff4757;

      &:hover {
        color: #ff3838;
        background: #fff5f5;
      }
    }
  }
}

// 空状态样式
.text-center {
  .mb-\[8px\] {
    font-size: 24px;
    opacity: 0.6;
  }
}

// 默认编辑器样式
.vxe-default-input,
.vxe-default-select {
  width: 100%;
  height: 32px;
  padding: 4px 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.5;
  transition: border-color 0.2s;

  &::placeholder {
    color: #bfbfbf;
  }
}

.vxe-default-select {
  cursor: pointer;
  background-color: #fff;

  option {
    padding: 8px;
  }
}
</style>

<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑考试' : '添加考试' }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between"></div>

        <div class="mt-[12px]">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full pb-[30px] pl-[20px]"
          >
            <CustomFormItem
              v-model="form.title"
              showType="dialog"
              prop="title"
              form-type="input"
              label="考试名称"
              placeholder="请输入考试名称"
              required
              :input-full-width="true"
            />

            <CustomFormItem
              v-model="form.time"
              showType="dialog"
              prop="time"
              form-type="datePicker"
              type="datetimerange"
              label="考试时间"
              required
              range-separator="至"
              start-placeholder="考试开始时间"
              end-placeholder="考试结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              format="YYYY-MM-DD HH:mm:ss"
              date-format="YYYY-MM-DD"
              time-format="HH:mm"
              clearable
              :disabled="isDisabled"
              :input-full-width="true"
            />

            <CustomFormItem
              v-model="form.type"
              showType="dialog"
              prop="type"
              form-type="radio"
              label="考试类型"
              required
              :options="[
                { label: '线上考试', value: 1 },
                // { label: '线下考试', value: 2 },
                // { label: '练习模式', value: 3 },
              ]"
              :disabled="isDisabled"
            />

            <CustomFormItem
              showType="dialog"
              form-type=""
              label="考试试卷"
              required
            >
              <div>
                <div v-if="testPaper.name">
                  <Button type="text" size="small" @click="handleEditTestPaper">
                    {{ getTestPaperName() }}
                  </Button>
                </div>
                <div v-else>
                  <Button
                    size="small"
                    @click="handleEditTestPaper"
                    type="warning"
                  >
                    选择试卷
                  </Button>
                </div>
              </div>
            </CustomFormItem>

            <CustomFormItem
              v-model="form.needRepeatExam"
              showType="dialog"
              prop="needRepeatExam"
              form-type="radio"
              label="是否需要补考"
              required
              :options="[
                { label: '需要', value: true },
                { label: '不需要', value: false },
              ]"
              :disabled="isDisabled"
            />

            <CustomFormItem
              v-if="form.needRepeatExam"
              v-model="form.maxRepeatExamCount"
              showType="dialog"
              prop="maxRepeatExamCount"
              form-type="inputNumber"
              label="补考次数"
              required
              :disabled="isDisabled"
            />

            <CustomFormItem
              v-if="form.needRepeatExam"
              v-model="form.repeatExamScopeType"
              showType="dialog"
              prop="repeatExamScopeType"
              form-type="radio"
              label="补考范围"
              required
              :options="[
                { label: '仅不合格可补考', value: 1 },
                { label: '不合格及未参加均可补考', value: 2 },
                { label: '仅未参加可补考', value: 3 },
              ]"
              :disabled="isDisabled"
            />

            <CustomFormItem
              v-if="form.needRepeatExam"
              v-model="form.repeatExamEndTime"
              showType="dialog"
              prop="repeatExamEndTime"
              form-type="datePicker"
              type="datetime"
              label="补考结束时间"
              required
              placeholder="请选择补考结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              format="YYYY-MM-DD HH:mm:ss"
              date-format="YYYY-MM-DD"
              time-format="HH:mm"
              :disabled="isDisabled"
            />

            <CustomFormItem
              v-model="form.categoryId"
              showType="dialog"
              prop="categoryId"
              form-type="cascader"
              label="考试分类"
              required
              :options="Exam.examClassifyList"
              :show-all-levels="false"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
              :disabled="isDisabled"
            />

            <CustomFormItem
              v-model="form.joinUserIdList"
              showType="dialog"
              prop="joinUserIdList"
              form-type="userSelect"
              label="考试人员"
              placeholder="请选择"
              required
              :isMobile="AppStore.isMobile"
              :options="Exam.userSelect"
              :userNicknameMap="Exam.userNicknameMap"
            />

            <CustomFormItem
              v-model="form.beforeNotifyMinute"
              showType="dialog"
              prop="beforeNotifyMinute"
              form-type="inputNumber"
              label="提前通知时间"
              required
              :disabled="isDisabled"
            />
          </Form>
        </div>
      </div>
    </BaseDialog>

    <Dialog
      title="选择试卷"
      v-model:visible="showTestPaperDialog"
      :width="isMobile ? '100%' : '40%'"
      append-to-body
      modal-class="test-paper-select"
    >
      <div class="">
        <vxe-table
          :data="testPaperList"
          :height="height - 40"
          :scroll-y="{ enabled: true, gt: 100 }"
          align="center"
          :row-config="{ isHover: true }"
          show-overflow
          :loading="testPaperLoading"
          border="none"
        >
          <vxe-column field="name" title="试卷名称" />
          <vxe-column field="type" title="试卷类型">
            <template #default="{ row }">
              {{ row.type == TestPaperType.FIXED ? '固定试卷' : '随机试卷' }}
            </template>
          </vxe-column>
          <vxe-column field="duration" title="考试时长">
            <template #default="{ row }">{{ row.duration / 60 }}分钟</template>
          </vxe-column>
          <vxe-column field="totalScore" title="总分数" />
          <vxe-column field="passScore" title="及格分数" />
          <vxe-column title="操作" width="100" fixed="right">
            <template #default="{ row }">
              <Button
                size="small"
                v-if="testPaper.id != row.id"
                @click="handleSelectTestPaper(row)"
              >
                选择
              </Button>
              <Button size="small" v-else type="primary" text>已选择</Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <template #footer>
        <div>
          <Button @click="showTestPaperDialog = false" size="small">
            关闭
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'
import { type FormInstance, type FormRules } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Dialog,
  Form,
  Input,
  InputNumber,
} from '@monorepo/ui'

import { examTaskPushApi } from '@/api/exam'
import {
  deleteTestPaperApi,
  getTestListApi,
  updateIngExamTaskDetail,
  updateTestPaperStatusApi,
} from '@/api/exam'
import { TestListRecord } from '@/api/exam/types'
import { useAppStore } from '@/store/modules/app'
import { useExamStore } from '@/store/modules/exam'
import eventbus from '@/utils/eventbus'

import { TestPaperType } from '../enum'

const AppStore = useAppStore()
const isMobile = computed(() => AppStore.isMobile)

const Exam = useExamStore()

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    resetForm()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const isDisabled = computed(() => {
  // 已发布的考试不能编辑
  return form.value.status == 1
})

const form = ref({
  id: '',
  type: 1,
  title: '',
  time: [],
  needRepeatExam: true,
  repeatExamScopeType: 1,
  maxRepeatExamCount: 5,
  joinUserIdList: [],
  categoryId: '',
  beforeNotifyMinute: 5,
  status: 0,
  repeatExamEndTime: '',
})

const resetForm = () => {
  form.value = {
    id: '',
    type: 1,
    title: '',
    time: [],
    needRepeatExam: true,
    repeatExamScopeType: 1,
    maxRepeatExamCount: 5,
    joinUserIdList: [],
    categoryId: '',
    beforeNotifyMinute: 5,
    status: 0,
    repeatExamEndTime: '',
  }
  testPaper.value = {
    name: '',
    id: '',
    duration: '',
  }
}

const rules = ref({
  title: [{ required: true, message: '请输入试卷名称', trigger: 'blur' }],
  time: [{ required: true, message: '请选择考试时间', trigger: 'blur' }],
  needRepeatExam: [
    { required: true, message: '请选择是否需要补考', trigger: 'blur' },
  ],
  repeatExamScopeType: [
    { required: true, message: '请选择补考范围', trigger: 'blur' },
  ],
  joinUserIdList: [
    { required: true, message: '请选择考试人员', trigger: 'blur' },
  ],
  maxRepeatExamCount: [
    { required: true, message: '请输入补考次数', trigger: 'blur' },
  ],
  categoryId: [{ required: true, message: '请选择考试分类', trigger: 'blur' }],
  beforeNotifyMinute: [
    { required: true, message: '请输入提前通知时间', trigger: 'blur' },
  ],
  repeatExamEndTime: [
    { required: true, message: '请选择补考时间', trigger: 'blur' },
  ],
})

const testPaper = ref({
  name: '',
  id: '',
  duration: '',
})

const getTestPaperName = () => {
  return `${testPaper.value.name}考试时长（${(Number(testPaper.value.duration) || 0) / 60}分钟）`
}
onMounted(() => {
  eventbus.$on('pushTestPaper', (row: any) => {
    testPaper.value = row
    _visible.value = true
  })

  eventbus.$on('editTest', (row: any) => {
    console.log(row, 'row----')
    form.value = {
      ...row,
      joinUserIdList: row.joinUserIds,
      time: [row.startTime, row.endTime],
      repeatExamEndTime: row.repeatExamEndTime,
    }

    testPaper.value = {
      name: row.testPaper,
      id: row.testPaperId,
      duration: row.duration,
    }

    console.log(form.value, 'form----')

    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('pushTestPaper')
  eventbus.$off('editTest')
})

const formRef = ref<FormInstance>()
const handleSubmit = async () => {
  if (!formRef.value) return

  // 判断是否选择考试时间
  if (!form.value.time || form.value.time.length == 0) {
    ElMessage.warning('请选择考试时间')
    return
  }

  if (!testPaper.value.id) {
    ElMessage.warning('请选择试卷')
    return
  }

  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      console.log(form.value, 'form----')

      const query: any = {
        ...form.value,
        categoryId: Array.isArray(form.value.categoryId)
          ? form.value.categoryId[form.value.categoryId.length - 1]
          : form.value.categoryId,
        startTime: form.value.time[0],
        endTime: form.value.time[1],
        paperId: testPaper.value.id,
        repeatExamEndTime: form.value.repeatExamEndTime,
      }

      if (form.value.id) {
        query.id = form.value.id
      } else {
        delete query.id
      }
      let res: any
      if (!isDisabled.value) {
        res = await examTaskPushApi(query)
      } else {
        res = await updateIngExamTaskDetail({
          title: query.title,
          id: query.id,
          joinUserIdList: query.joinUserIdList,
        })
      }

      if (res.status) {
        if (form.value.id) {
          ElMessage.success('编辑成功')
        } else {
          ElMessage.success('添加成功')
        }
        resetForm()
        _visible.value = false
        emit('refresh')
      } else {
        ElMessage.error('操作失败')
      }
    } else {
      console.log('error submit!!')
    }
  })
}

const showTestPaperDialog = ref(false)

const testPaperList = ref<TestListRecord[]>([])
const testPaperLoading = ref(false)
const search = ref('')
const getTestPaperList = async () => {
  testPaperLoading.value = true
  const res = await getTestListApi(search.value)
  if (res.status) {
    testPaperList.value = res.info.records
  }
  testPaperLoading.value = false
}
const handleEditTestPaper = () => {
  showTestPaperDialog.value = true
  getTestPaperList()
}

const handleSelectTestPaper = (row: TestListRecord) => {
  testPaper.value = row
  showTestPaperDialog.value = false
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;

    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--row {
      background-color: transparent !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}
:deep(.vxe-table--layout-wrapper) {
  background-color: transparent !important;
}
:deep(.vxe-table--render-wrapper) {
  .vxe-table--header-wrapper {
    background-color: transparent !important;
  }
  .vxe-header--column {
    background-color: transparent !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>

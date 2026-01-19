<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑试卷' : '添加试卷' }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-[10px]"></div>
        </div>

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
            class="h-full pl-[20px]"
          >
            <CustomFormItem
              v-model="form.type"
              showType="dialog"
              prop="type"
              form-type="radio"
              label="试卷类型"
              required
              :options="[
                // {
                //   label: '固定试卷',
                //   value: TestPaperType.FIXED,
                // },
                {
                  label: '随机试卷',
                  value: TestPaperType.RANDOM,
                },
              ]"
            />
            <CustomFormItem
              v-model="form.name"
              showType="dialog"
              prop="name"
              form-type="input"
              label="试卷名称"
              placeholder="请输入试卷名称"
              required
            />

            <CustomFormItem
              v-model="form.bankIdList"
              showType="dialog"
              form-type=""
              label="试卷题目"
              placeholder=""
              required
              className="w-full"
            >
              <div class="min-h-[100px] w-full">
                <div
                  class="flex items-center justify-end"
                  v-if="!questionBank.length"
                >
                  <Button
                    size="small"
                    @click="selectQuestionDialogVisible = true"
                  >
                    <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>

                    <span class="ml-[4px]">选择题库</span>
                  </Button>
                </div>
                <div v-else>
                  <Button
                    size="small"
                    type="primary"
                    @click="selectQuestionDialogVisible = true"
                  >
                    <svg-icon icon-class="edit" size="12" />
                    <span class="ml-[4px]">修改题库</span>
                  </Button>
                  <vxe-table
                    class="question-bank-container-table mt-[12px]"
                    :data="listBankData"
                    :height="height - 400"
                    :scroll-y="{ enabled: true, gt: 100 }"
                    :row-config="{ isHover: true }"
                    show-overflow
                    ref="tableRef"
                    show-footer
                    :footer-data="footerData"
                  >
                    <vxe-column
                      type="seq"
                      width="80"
                      title="序号"
                      align="center"
                    />
                    <vxe-column
                      field="examBankName"
                      title="名称"
                      align="center"
                    />
                    <vxe-column field="detailVoList" title="单选题">
                      <template #default="{ row }">
                        <div>
                          共
                          {{
                            row.detailVoList.find(
                              (item: DetailVoList) =>
                                item.questionType == QuestionType.SINGLE_CHOICE
                            )?.num || 0
                          }}
                          题
                        </div>
                      </template>

                      <template #footer="{ row }">
                        <div>
                          <div class="flex items-center gap-[10px]">
                            <InputNumber
                              v-model="row._singleChoiceTotal"
                              class="!w-[120px]"
                              placeholder="题目数量"
                              :min="0"
                              :max="row.singleChoiceTotal"
                              :key="row.singleChoiceTotal"
                              controls-position="right"
                              size="small"
                              :controls="false"
                            />
                            <div class="w-[100px]">
                              共 {{ row.singleChoiceTotal }} 题
                            </div>
                          </div>
                          <div class="mt-[10px] w-[120px]">
                            <InputNumber
                              v-model="row.singleQuestionScore"
                              placeholder="单题分值"
                              size="small"
                              :controls="false"
                              :min="0"
                            />
                          </div>
                        </div>
                      </template>
                    </vxe-column>
                    <vxe-column field="detailVoList" title="多选题">
                      <template #default="{ row }">
                        <div>
                          共
                          {{
                            row.detailVoList.find(
                              (item: DetailVoList) =>
                                item.questionType ==
                                QuestionType.MULTIPLE_CHOICE
                            )?.num || 0
                          }}
                          题
                        </div>
                      </template>
                      <template #footer="{ row }">
                        <div>
                          <div class="flex items-center gap-[10px]">
                            <InputNumber
                              v-model="row._multipleChoiceTotal"
                              class="!w-[120px]"
                              placeholder="题目数量"
                              :min="0"
                              :max="row.multipleChoiceTotal"
                              controls-position="right"
                              size="small"
                              :controls="false"
                              :key="row.multipleChoiceTotal"
                            />
                            <div class="w-[100px]">
                              共 {{ row.multipleChoiceTotal }} 题
                            </div>
                          </div>
                          <div class="mt-[10px] w-[120px]">
                            <InputNumber
                              v-model="row.multipleChoiceQuestionScore"
                              placeholder="单题分值"
                              size="small"
                              :controls="false"
                            />
                          </div>
                        </div>
                      </template>
                    </vxe-column>
                    <vxe-column field="detailVoList" title="判断题">
                      <template #default="{ row }">
                        <div>
                          共
                          {{
                            row.detailVoList.find(
                              (item: DetailVoList) =>
                                item.questionType == QuestionType.JUDGMENT
                            )?.num || 0
                          }}
                          题
                        </div>
                      </template>
                      <template #footer="{ row }">
                        <div>
                          <div class="flex items-center gap-[10px]">
                            <InputNumber
                              v-model="row._judgmentTotal"
                              class="!w-[120px]"
                              placeholder="题目数量"
                              :min="0"
                              :max="row.judgmentTotal"
                              controls-position="right"
                              size="small"
                              :controls="false"
                              :key="row.judgmentTotal"
                            />
                            <div class="w-[100px]">
                              共 {{ row.judgmentTotal }} 题
                            </div>
                          </div>
                          <div class="mt-[10px] w-[120px]">
                            <InputNumber
                              v-model="row.judgmentQuestionScore"
                              placeholder="单题分值"
                              size="small"
                              :min="0"
                              :controls="false"
                            />
                          </div>
                        </div>
                      </template>
                    </vxe-column>
                    <vxe-column field="detailVoList" title="填空题">
                      <template #default="{ row }">
                        <div>
                          共
                          {{
                            row.detailVoList.find(
                              (item: DetailVoList) =>
                                item.questionType == QuestionType.FILL_BLANK
                            )?.num || 0
                          }}
                          题
                        </div>
                      </template>
                      <template #footer="{ row }">
                        <div>
                          <div class="flex items-center gap-[10px]">
                            <InputNumber
                              v-model="row._fillBlankTotal"
                              class="!w-[120px]"
                              placeholder="题目数量"
                              :min="0"
                              :max="row.fillBlankTotal"
                              controls-position="right"
                              size="small"
                              :controls="false"
                              :key="row.fillBlankTotal"
                            />
                            <div class="w-[100px]">
                              共 {{ row.fillBlankTotal }} 题
                            </div>
                          </div>
                          <div class="mt-[10px] w-[120px]">
                            <InputNumber
                              v-model="row.fillBlankQuestionScore"
                              placeholder="单题分值"
                              size="small"
                              :controls="false"
                              :min="0"
                            />
                          </div>
                        </div>
                      </template>
                    </vxe-column>
                    <vxe-column
                      title="操作"
                      width="200"
                      fixed="right"
                      align="center"
                    >
                      <template #default="{ row }">
                        <Button
                          type="info"
                          size="small"
                          text
                          class="!p-[5px]"
                          @click="handleDelete(row)"
                        >
                          <svg-icon
                            icon-class="remove"
                            size="22"
                            color="var(--error-color)"
                          />
                        </Button>
                      </template>
                      <template #footer="{ row }">
                        <div>
                          <div
                            class="mt-[10px] flex w-[200px] items-center gap-[10px]"
                          >
                            <div class="w-[80px]">总题数</div>
                            <div class="w-[50px]">
                              {{
                                Number(row._singleChoiceTotal) +
                                Number(row._multipleChoiceTotal) +
                                Number(row._judgmentTotal) +
                                Number(row._fillBlankTotal)
                              }}
                            </div>
                          </div>
                          <div
                            class="mt-[10px] flex w-[200px] items-center gap-[10px]"
                          >
                            <div class="w-[80px]">总分数</div>
                            <div class="w-[50px]">
                              {{
                                row._singleChoiceTotal *
                                  row.singleQuestionScore +
                                row._multipleChoiceTotal *
                                  row.multipleChoiceQuestionScore +
                                row._judgmentTotal * row.judgmentQuestionScore +
                                row._fillBlankTotal * row.fillBlankQuestionScore
                              }}
                            </div>
                          </div>
                        </div>
                      </template>
                    </vxe-column>
                  </vxe-table>
                </div>
              </div>
            </CustomFormItem>

            <CustomFormItem
              v-model="form.multipleQuestionType"
              showType="dialog"
              form-type="radio"
              prop="multipleQuestionType"
              label="多选题得分设置"
              required
              :options="[
                {
                  label: '全部正确得分',
                  value: 1,
                },
                // {
                //   label: '部分正确得分',
                //   value: '2',
                // },
              ]"
            />

            <CustomFormItem
              v-model="form.duration"
              showType="dialog"
              form-type="input"
              label="考试时长 (分钟)"
              placeholder="请输入考试时长(分钟)"
              required
              prop="duration"
            />

            <CustomFormItem
              v-model="form.passLine"
              showType="dialog"
              form-type=""
              label="及格线"
              placeholder="请输入及格线"
              labelInfo="总分*及格线=及格分数"
              required
              prop="passLine"
            >
              <div class="w-full">
                <InputNumber
                  v-model="form.passLine"
                  placeholder="请输入及格线"
                  :min="0"
                  :max="1"
                  :step="0.1"
                  :controls="false"
                  class="passLine !w-full"
                />
              </div>
            </CustomFormItem>
          </Form>
        </div>
      </div>
      <SelectQuestionDialog
        v-model:visible="selectQuestionDialogVisible"
        @select="handleSelect"
      />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { CloseBold } from '@element-plus/icons-vue'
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

import { SvgIcon } from '@monorepo/svgIcon'
import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  Input,
  InputNumber,
} from '@monorepo/ui'

import { getTestPaperListApi, saveTestPaperApi } from '@oa/api/exam'
import { DetailVoList, TestPaperListBankData } from '@oa/api/exam/types'
import eventbus from '@oa/utils/eventbus'
import { QuestionType, TestPaperType } from '@oa/views/HumanResources/exam/enum'

import SelectQuestionDialog from './SelectQuestionDialog.vue'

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
})

watch([() => props.visible], () => {
  if (props.visible) {
    getTestPaperList()
  } else {
    resetForm()
  }

  _visible.value = props.visible
})

const listBankData = ref<TestPaperListBankData[]>([])
const getTestPaperList = async () => {
  if (!questionBank.value.length) {
    listBankData.value = []
    return
  }
  const res = await getTestPaperListApi(
    questionBank.value.map((item) => item.id)
  )
  listBankData.value = res.info
  console.log(listBankData.value, 'listBankData')
}

const form = ref({
  name: '',
  type: TestPaperType.RANDOM,
  status: '',
  multipleQuestionType: 1,
  duration: 120,
  passLine: 0.8,
  bankQuestionPickConfigDTOList: [],
  bankIdList: [],
})

const resetForm = () => {
  form.value = {
    name: '',
    type: TestPaperType.RANDOM,
    status: '',
    multipleQuestionType: 1,
    duration: 120,
    passLine: 0.8,
    bankQuestionPickConfigDTOList: [],
    bankIdList: [],
  }
  listBankData.value = []
  questionBank.value = []
  pickBankConfig.value = []
}

const rules = ref({
  name: [{ required: true, message: '请输入试卷名称', trigger: 'blur' }],
  status: [{ required: true, message: '请选择试卷状态', trigger: 'blur' }],
  bankIdList: [{ required: true, message: '请选择题库', trigger: 'blur' }],
  duration: [{ required: true, message: '请输入考试时长', trigger: 'blur' }],
  passLine: [{ required: true, message: '请输入及格线', trigger: 'blur' }],
  multipleQuestionType: [
    { required: true, message: '请选择多选题得分设置', trigger: 'blur' },
  ],
})

const selectQuestionDialogVisible = ref(false)
const questionBank = ref<any[]>([])

const handleSelect = (selected: any[]) => {
  questionBank.value = selected
  getTestPaperList()
  console.log(questionBank.value)
}

// const footerData = ref([{ seq: '', num: '282' }])
const footerData = computed(() => {
  // 单选总数
  let singleChoiceTotal = 0

  // 多选总数
  let multipleChoiceTotal = 0

  // 判断总数
  let judgmentTotal = 0

  // 填空总数
  let fillBlankTotal = 0

  listBankData.value.forEach((item) => {
    item.detailVoList.forEach((item) => {
      if (item.questionType == QuestionType.SINGLE_CHOICE) {
        singleChoiceTotal += Number(item.num)
      }
      if (item.questionType == QuestionType.MULTIPLE_CHOICE) {
        multipleChoiceTotal += Number(item.num)
      }
      if (item.questionType == QuestionType.JUDGMENT) {
        judgmentTotal += Number(item.num)
      }
      if (item.questionType == QuestionType.FILL_BLANK) {
        fillBlankTotal += Number(item.num)
      }
    })
  })
  const getBankConfig = (
    type: number
  ): { num: string; onceQuestionScore: string } => {
    const config = pickBankConfig.value.find(
      (item) => item.questionType == type
    )
    if (config) {
      return config
    }
    return {
      num: '',
      onceQuestionScore: '',
    }
  }
  return [
    {
      seq: '',
      singleChoiceTotal, // 单选总数
      _singleChoiceTotal: getBankConfig(QuestionType.SINGLE_CHOICE).num, // 单选总数
      singleQuestionScore: getBankConfig(QuestionType.SINGLE_CHOICE)
        .onceQuestionScore, // 单选分值
      multipleChoiceTotal, // 多选总数
      _multipleChoiceTotal: getBankConfig(QuestionType.MULTIPLE_CHOICE).num, // 多选总数
      multipleChoiceQuestionScore: getBankConfig(QuestionType.MULTIPLE_CHOICE)
        .onceQuestionScore, // 多选分值
      judgmentTotal, // 判断总数
      _judgmentTotal: getBankConfig(QuestionType.JUDGMENT).num, // 判断总数
      judgmentQuestionScore: getBankConfig(QuestionType.JUDGMENT)
        .onceQuestionScore, // 判断分值
      fillBlankTotal, // 填空总数
      _fillBlankTotal: getBankConfig(QuestionType.FILL_BLANK).num, // 填空总数
      fillBlankQuestionScore: getBankConfig(QuestionType.FILL_BLANK)
        .onceQuestionScore, // 填空分值
    },
  ]
})

const handleDelete = (row: any) => {
  listBankData.value = listBankData.value.filter((item) => item.id !== row.id)
}

const formRef = ref<FormInstance>()
const saveLoading = ref(false)
const handleConfirm = async () => {
  console.log(form.value)
  if (!formRef.value) return
  await formRef.value?.validate(async (valid, fields) => {
    console.log(valid, fields, '-------')
    if (valid) {
      saveLoading.value = true
      const query: any = {
        name: form.value.name,
        type: form.value.type,
        multipleQuestionType: form.value.multipleQuestionType,
        duration: form.value.duration * 60,
        passLine: form.value.passLine,
        bankQuestionPickConfigDTOList: [],
        bankIdList: [],
      }

      // 单选
      if (footerData.value[0]._singleChoiceTotal) {
        query.bankQuestionPickConfigDTOList.push({
          questionType: QuestionType.SINGLE_CHOICE,
          num: Number(footerData.value[0]._singleChoiceTotal),
          onceQuestionScore: Number(footerData.value[0].singleQuestionScore),
        })
      }

      // 多选
      if (footerData.value[0]._multipleChoiceTotal) {
        query.bankQuestionPickConfigDTOList.push({
          questionType: QuestionType.MULTIPLE_CHOICE,
          num: Number(footerData.value[0]._multipleChoiceTotal),
          onceQuestionScore: Number(
            footerData.value[0].multipleChoiceQuestionScore
          ),
        })
      }

      // 判断
      if (footerData.value[0]._judgmentTotal) {
        query.bankQuestionPickConfigDTOList.push({
          questionType: QuestionType.JUDGMENT,
          num: Number(footerData.value[0]._judgmentTotal),
          onceQuestionScore: Number(footerData.value[0].judgmentQuestionScore),
        })
      }

      // 填空
      if (footerData.value[0]._fillBlankTotal) {
        query.bankQuestionPickConfigDTOList.push({
          questionType: QuestionType.FILL_BLANK,
          num: Number(footerData.value[0]._fillBlankTotal),
          onceQuestionScore: Number(footerData.value[0].fillBlankQuestionScore),
        })
      }

      if (!query.bankQuestionPickConfigDTOList.length) {
        ElMessage.warning('请设置试卷题目')
        return
      }

      // 题库
      if (questionBank.value.length) {
        query.bankIdList = questionBank.value.map((item) => item.id)
      } else {
        ElMessage.warning('请选择试卷题库')
        return
      }

      // @ts-ignore
      if (form.value.id) {
        // @ts-ignore
        query.id = form.value.id
      }

      console.log(query, 'query')

      const res = await saveTestPaperApi(query)
      if (res.status) {
        ElMessage.success('保存成功')
        resetForm()
        _visible.value = false
        emit('refresh')
      }

      saveLoading.value = false
    } else {
      console.log('error submit!', fields)
    }
  })
}

const pickBankConfig = ref<any[]>([])
onMounted(() => {
  eventbus.$on('editTestPaper', (data: any) => {
    console.log(data)
    try {
      const ids = JSON.parse(data.pickBankIds)

      if (Array.isArray(ids)) {
        questionBank.value = ids.map((item: any) => {
          return {
            id: item,
          }
        })
        getTestPaperList()
      }

      if (data.pickBankConfig) {
        pickBankConfig.value = JSON.parse(data.pickBankConfig)
      }

      console.log(pickBankConfig.value, 'pickBankConfig')

      // @ts-ignore
      form.value.id = data.id
      form.value.name = data.name
      form.value.type = data.type
      form.value.multipleQuestionType = data.multipleQuestionType
      form.value.duration = data.duration / 60
      form.value.passLine = data.passLine

      _visible.value = true
    } catch (error) {
      console.log(error, 'error')
    }
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editTestPaper')
})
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
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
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

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}

.passLine {
  :deep(input) {
    text-align: left;
  }
}
</style>

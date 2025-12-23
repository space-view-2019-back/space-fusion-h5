<template>
  <div class="instruction-picker-container" ref="instructionPickerContainerRef">
    <el-tabs
      v-loading="isLoading"
      element-loading-text="拼命加载中..."
      class="tab-container"
      tab-position="left"
      v-model="currentInsType"
      @tab-click="onCurrentInsTypeChange"
    >
      <TabPane v-for="item in insTypes" :key="item" :name="item" :label="item">
        <el-card shadow="never" :body-style="{ padding: '0px' }">
          <!-- 指令搜索框 -->
          <div class="ins-search-container h-[60px]">
            <p>指令查询</p>
            <Input
              v-model="searchContent"
              @input="queryInsListByName"
              placeholder="请输入指令名称"
              style="width: 100%"
            />
          </div>

          <!--  指令选择Table -->
          <div class="w-full select-none">
            <vxe-table
              :data="insList"
              stripe
              :height="instructionPickerContainerHeight - 60"
              show-overflow
              empty-text="暂无数据..."
              align="center"
              class="ins-table"
              ref="tableRef"
              :row-config="{ isCurrent: true, isHover: true }"
              :scroll-y="{ enabled: true, gt: 0 }"
              @cell-dblclick="handleCellDblclick"
            >
              <vxe-column
                title="指令代号"
                align="center"
                :width="columnWidth.code"
              >
                <template #default="{ row }">
                  <div v-text="row.code" style="cursor: pointer" />
                </template>
              </vxe-column>

              <vxe-column
                title="星上代号"
                field="fileCode"
                align="center"
                :width="columnWidth.fileCode"
              />

              <vxe-column
                title="指令名称"
                align="center"
                :min-width="columnWidth.name"
              >
                <template #default="{ row }">
                  <div
                    v-text="row.name"
                    :class="{ instructionDisabled: row.isDisable }"
                    style="cursor: pointer"
                  />
                </template>
              </vxe-column>

              <vxe-column
                v-if="isShowInsContent"
                title="指令数据 "
                align="center"
                :min-width="columnWidth.content"
                field="content"
              />
            </vxe-table>
          </div>
        </el-card>
      </TabPane>

      <!-- 自定义注入数据 -->
      <TabPane
        class="custom-data-pane"
        name="自定义注入数据"
        label="自定义注入数据"
        key="自定义注入数据"
      >
        <el-form label-width="75px" size="medium" class="custom-form">
          <el-form-item label="数据类型:">
            <Select v-model="dataBlock.type">
              <SelectOption :key="3" label="程控指令块" :value="3" />
              <SelectOption :key="4" label="程控数据块" :value="4" />
            </Select>
          </el-form-item>
          <el-form-item label="数据描述:">
            <Input v-model="dataBlock.description" />
          </el-form-item>
          <el-form-item label="数据内容:">
            <Input
              type="textarea"
              :autosize="{ minRows: 6, maxRows: 12, rows: 6 }"
              v-model="dataBlock.content"
              placeholder="请输入遥测注入数据"
            />
          </el-form-item>
        </el-form>
        <div class="form-actions">
          <Button type="primary" size="small" @click="addDataBlock">
            确认添加
          </Button>
        </div>
      </TabPane>

      <!-- 批量添加指令 -->
      <TabPane
        class="batch-ins-pane"
        name="批量添加指令"
        label="批量添加指令"
        key="批量添加指令"
      >
        <div class="batch-ins-pane-scroll">
          <el-form
            size="medium"
            ref="formRef"
            :model="batchInsForm"
            :rules="rules"
          >
            <el-form-item label="数据内容" prop="instructions">
              <el-input
                type="textarea"
                v-model="batchInsForm.instructions"
                :placeholder="placeholder"
                @input="handleInput"
                :autosize="{ minRows: 4, maxRows: 8 }"
              />
            </el-form-item>
          </el-form>
          <vxe-table
            align="center"
            :data="tableData"
            max-height="50%"
            show-overflow
            class="batch-table"
            stripe
            :row-config="{ height: 40, isHover: true }"
          >
            <vxe-column type="seq" width="60" title="序号" />
            <vxe-column field="instructionType" width="100" title="指令类型">
              <template #default="{ row }">
                {{ typeInstructionMaps[row.instructionType] }}
              </template>
            </vxe-column>
            <vxe-column field="description" title="指令名称" />
            <vxe-column field="content" title="指令内容" />
          </vxe-table>
        </div>
        <div class="form-actions">
          <Button type="primary" size="small" @click="addBatchInstruction">
            添加指令
          </Button>
        </div>
      </TabPane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import {
  instructionApi,
  instructionControllerApiInstruction,
} from '@satManager/utils/generatedRequest'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Input,
  Select,
  SelectOption,
  TabPane,
  Tabs,
} from '@monorepo/ui'

const props = defineProps<{
  satelliteId: string
  isShowInsContent?: boolean
  tableHeight?: number
  isSendInstruction?: boolean
}>()

const emit = defineEmits<{
  onInsSelected: [ins: any]
  onBatchInsSelected: [insArr: any[]]
}>()

const app = useAppStore()

const isLoading = ref(false)
const insTypes = ref<string[]>([])
const insTypeInsListMap = ref<Record<string, any[]>>({})
const currentInsType = ref('')
const searchContent = ref('')
const insList = ref<any[]>([])
const formRef = ref<any>(null)

const instructionPickerContainerRef = ref<any>(null)
const { height: instructionPickerContainerHeight } = useElementSize(
  instructionPickerContainerRef
)
const dataBlock = ref({
  description: '',
  type: 3,
  content: '',
})

const columnWidth = computed(() => {
  // 指令内容展示
  if (props.isShowInsContent) {
    return {
      code: 80,
      fileCode: 80,
      name: 150,
      content: 150,
    }
  }

  return {
    code: 120,
    fileCode: 120,
    name: 200,
    content: 100,
  }
})

const placeholder =
  '数据块_20221025成像目标20' +
  '\n' +
  '03E040FF00B000011C13682AAAA...AAA51B8' +
  '\n\n' +
  '指令块_成像任务模板 2022-10-24 14:15:10' +
  '\n' +
  '03E040FF00B000011C1368D0AAA...AAA51B8'

const batchInsForm = ref({
  instructions: '',
})

const rules = {
  instructions: [
    {
      required: true,
      message: '请输入指令数据',
      trigger: ['blur', 'change'],
    },
  ],
}

const tableData = ref<any[]>([])
const timer = ref<any>(null)

const instructionTypeMaps: Record<string, number> = {
  直接指令: 1,
  间接指令: 2,
  程控指令块: 3,
  指令块: 3,
  程控数据块: 4,
  数据块: 4,
}

const typeInstructionMaps: Record<number, string> = {
  1: '直接指令',
  2: '间接指令',
  3: '程控指令块',
  4: '程控数据块',
}

const satellite = computed(() => app.satellite)

/**
 * 根据卫星ID获取指令组
 */
const getInstructionGroup = async (jumpToFirst = true) => {
  isLoading.value = true
  try {
    const res =
      await instructionControllerApiInstruction.instructionControllerQueryInstructionGroupBySatelliteId(
        {
          satelliteId: props.satelliteId,
        }
      )

    console.log(res, 'res')

    const result = res.data
    if (!result.status) {
      ElMessage.error(`获取指令信息失败,原因${result.msg}`)
      return
    }
    insTypeInsListMap.value = result.info || {}

    // TODO: 需要实现获取指令组的 API
    // const res = await InstructionModel.queryInstructionGroupBySatelliteId(
    //   props.satelliteId
    // )
    // const result = res.data
    // if (!result.status) {
    //   ElMessage.error(`获取指令信息失败,原因${result.msg}`)
    //   return
    // }
    insTypeInsListMap.value = result.info
    insTypes.value = Object.keys(insTypeInsListMap.value)

    if (jumpToFirst && insTypes.value.length > 0) {
      currentInsType.value = insTypes.value[0]
    }
    onCurrentInsTypeChange()
    isLoading.value = false
  } catch (error) {
    console.error('获取指令组失败:', error)
    isLoading.value = false
  }
}

/**
 * 指令类型Tab Change时触发
 */
const onCurrentInsTypeChange = () => {
  nextTick(() => {
    insList.value = insTypeInsListMap.value[currentInsType.value] || []
  })
}

/**
 * 根据指令名称搜索指令
 */
const queryInsListByName = () => {
  const insName = searchContent.value
  if (!insName) {
    insList.value = insTypeInsListMap.value[currentInsType.value] || []
    return
  }
  const results: any[] = []
  Object.values(insTypeInsListMap.value).forEach((insListArr) => {
    results.push(
      ...insListArr.filter((ins) => {
        return (
          PinyinMatch.match(ins.name, insName) ||
          PinyinMatch.match(ins.code, insName) ||
          PinyinMatch.match(ins.fileCode, insName)

          // ins.name?.indexOf(insName) !== -1 ||
          // ins.code?.includes(insName) ||
          // ins.fileCode?.includes(insName)
        )
      })
    )
  })
  insList.value = results
}

/**
 * 添加自定义注入数据
 */
const addDataBlock = () => {
  let content = dataBlock.value.content.replaceAll(/\s*/g, '')
  // @ts-ignore
  const insSatelliteCode = '0' + satellite.value?.['instructionSatelliteCode']
  if (!content.startsWith(insSatelliteCode)) {
    ElMessage.error(`自定义上注数据格式错误，不以${insSatelliteCode}开头,`)
    return
  }
  if (content.length % 32 !== 0) {
    ElMessage.error('自定义上注数据长度不正确，请检查长度,')
    return
  }
  const ins = {
    code: 'Block',
    name: dataBlock.value.description,
    content: content,
    type: dataBlock.value.type,
    instructionSendType: true,
    uuid: Date.now().toString(),
  }
  emit('onInsSelected', ins)
  ElMessage.success('自定义上注数据添加成功,')
  dataBlock.value.description = ''
  dataBlock.value.content = ''
  dataBlock.value.type = 3
}

/**
 * 添加批量指令
 */
const addBatchInstruction = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      if (checkBatchIns(tableData.value)) return
      emit('onBatchInsSelected', tableData.value)
    }
  })
}

/**
 * 批量添加指令结果反馈
 */
const resultFeedback = (status: boolean) => {
  if (status) {
    formRef.value?.resetFields()
    tableData.value = []
  }
  isLoading.value = false
}

/**
 * 校检批量添加指令数据
 */
const checkBatchIns = (table: any[]): boolean => {
  // @ts-ignore
  const insSatelliteCode = '0' + satellite.value?.['instructionSatelliteCode']
  if (!table.length) {
    ElMessage.error(`指令列表为空`)
    return true
  }
  return table.some((e, index) => {
    if (e.instructionType === 1) {
      ElMessage.error(`第${index + 1}条为直接指令，暂不支持此类型`)
      return true
    }

    if (!e.instructionType) {
      ElMessage.error(`第${index + 1}条自定义上注指令类型为空`)
      return true
    }

    const description = e.description?.trim()
    if (!description) {
      ElMessage.error(`第${index + 1}条自定义上注指令名称为空`)
      return true
    }

    if (!e.content.startsWith(insSatelliteCode) && e.instructionType !== 2) {
      ElMessage.error(
        `第${index + 1}条自定义上注指令格式错误，不以${insSatelliteCode}开头`
      )
      return true
    }

    const reg = /^[0-9A-F]+$/
    if (!reg.test(e.content)) {
      ElMessage.error(
        `第${index + 1}条指令内容不符合要求，只能为16进制数字组成，不能包含空格、换行等其他字符`
      )
      return true
    }

    if (e.instructionType === 2 && e.content.length !== 8) {
      ElMessage.error(`第${index + 1}条自定义上注指令长度必须为8，请检查长度`)
      return true
    }
    if (e.instructionType !== 2 && e.content.length % 32 !== 0) {
      ElMessage.error(`第${index + 1}条自定义上注指令长度不正确，请检查长度`)
      return true
    }
    return false
  })
}

/**
 * 选择指令
 */
const onInsSelected = (ins: any) => {
  if (ins.isDisable) {
    ElMessage.error('此指令已禁发！')
    return
  }
  emit('onInsSelected', ins)
}

const handleCellDblclick = ({ row }: { row: any }) => {
  if (!props.isSendInstruction) {
    return
  }

  onInsSelected(row)
}

/**
 * 批量添加指令输入框
 */
const handleInput = (value: string) => {
  if (timer.value) {
    clearTimeout(timer.value)
  }
  timer.value = setTimeout(() => {
    const newValue = value.replace(/\r+|\n+|_/g, '&')
    const valueArr = newValue.split('&')
    const tableDataArr: any[] = []
    /* 匹配秒为小数的时间 */
    const reg = /([01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d?/
    for (let index = 0; index < valueArr.length - 1; index = index + 3) {
      const row: any = {}
      if (index % 3 === 0) {
        row.instructionType = instructionTypeMaps[valueArr[index]]
        row.type = row.instructionType
        let description = valueArr[index + 1]
        if (reg.test(description)) {
          row.description = description.split('.')[0]
        } else {
          row.description = description
        }
        row.content = valueArr[index + 2]
      }
      row.taskType = 1
      tableDataArr.push(row)
    }
    tableData.value = tableDataArr
  }, 500)
}

const tableRef = ref<any>(null)

// 取消当前行
const cancelCurrentRow = () => {
  const $table = tableRef.value
  console.log($table, 'tableRef')
  if ($table) {
    if (Array.isArray($table)) {
      return $table[
        insTypes.value.findIndex((item) => item === currentInsType.value)
      ].clearCurrentRow()
    }

    return $table.clearCurrentRow()
  }
}

const getCurrentEvent = () => {
  const $table = tableRef.value

  console.log($table, 'tableRef')
  if ($table) {
    if (Array.isArray($table)) {
      return $table[
        insTypes.value.findIndex((item) => item === currentInsType.value)
      ].getCurrentRecord()
    }

    return $table.getCurrentRecord()
  }
}

watch(
  () => props.satelliteId,
  () => {
    getInstructionGroup()
  },
  { immediate: true }
)

onMounted(() => {
  getInstructionGroup()
})

defineExpose({
  resultFeedback,
  getCurrentEvent,
  cancelCurrentRow,
})
</script>

<style lang="scss" scoped>
.tab-container {
  height: 100% !important;
}

.instruction-picker-container {
  height: 100% !important;
  display: flex;
  flex-direction: column;
  background: var(--fill-base);

  :deep(.row--current) {
    background: var(--tag-border-success) !important;
    color: var(--text-white) !important;
  }
}

/* 标红被禁用的指令 */
.instructionDisabled {
  width: 100%;
  height: 100%;
  color: var(--error-color);
  font-weight: 500;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    width: 100%;
    height: 1px;
    background: var(--error-color);
    opacity: 0.6;
  }
}

/* 指令搜索框 */
.ins-search-container {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(
    135deg,
    var(--fill-light) 0%,
    var(--fill-base) 100%
  );
  border-bottom: 1px solid var(--border-dark);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  p {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
    margin-right: 16px;
    white-space: nowrap;
    letter-spacing: 0.3px;
  }

  :deep(.el-input) {
    flex: 1;

    .el-input__wrapper {
      border-radius: 6px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      border: 1px solid var(--form-border);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        border-color: var(--el-color-primary);
        box-shadow: 0 2px 8px rgba(12, 140, 233, 0.15);
      }

      &.is-focus {
        border-color: var(--el-color-primary);
        box-shadow: 0 0 0 2px rgba(12, 140, 233, 0.1);
      }
    }
  }
}

/* 批量表格样式 */
.batch-table {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  :deep(.vxe-table--header-wrapper) {
    background: linear-gradient(
      135deg,
      var(--fill-light) 0%,
      var(--bg-page) 100%
    );
  }

  :deep(.vxe-table--body-wrapper) {
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--text-placeholder) 100%
      );
      border-radius: 4px;
    }

    &::-webkit-scrollbar-track {
      background: var(--bg-page);
    }
  }

  :deep(.vxe-body--row) {
    &:hover {
      background: var(--reply-color) !important;
    }
  }
}

/* 表单样式 */
.custom-form {
  margin-bottom: 20px;

  :deep(.el-form-item) {
    margin-bottom: 24px;

    .el-form-item__label {
      font-weight: 500;
      color: var(--text-primary);
      font-size: 14px;
    }
  }
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid var(--border-dark);
  margin-top: 20px;

  :deep(.el-button) {
    border-radius: 6px;
    padding: 10px 24px;
    font-weight: 500;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
    transition: all 0.3s;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.12);
    }

    &:active {
      transform: translateY(0);
    }
  }
}

/* 自定义数据面板 */
.custom-data-pane {
  padding: 24px;
  background: var(--fill-base);
}

/* 批量添加指令面板 */
.batch-ins-pane {
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--fill-base);

  .batch-ins-pane-scroll {
    flex: 1;
    overflow-y: auto;
    padding-right: 12px;
    margin-bottom: 20px;

    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--text-placeholder) 100%
      );
      border-radius: 4px;
    }

    &::-webkit-scrollbar-track {
      background: var(--bg-page);
      border-radius: 4px;
    }
  }
}

/* el-tabs样式 */
:deep(.el-tabs) {
  background: var(--fill-base);
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-tabs__header) {
  height: 100%;
  min-width: 140px;
  margin-right: 0 !important;
  background: linear-gradient(
    180deg,
    var(--fill-light) 0%,
    var(--bg-page) 100%
  );
  border-right: 1px solid var(--border-dark);
  padding: 12px 0;

  .el-tabs__nav-wrap {
    padding: 0 !important;
  }

  .el-tabs__nav-prev,
  .el-tabs__nav-next {
    display: none;
  }

  .el-tabs__nav {
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 0 8px;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--text-placeholder) 100%
      );
      border-radius: 3px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }
  }
}

:deep(.el-tabs__content) {
  height: 100%;
  padding: 0;
  background: var(--fill-base);
}

/* Card 样式优化 */
:deep(.el-card) {
  border-radius: 0;
  box-shadow: none;
  border: none;
  overflow: hidden;
  background: var(--fill-base);
}

:deep(.el-card__body) {
  padding: 0 !important;
}

/* 输入框样式优化 */
:deep(.el-input__wrapper) {
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border: 1px solid var(--form-border);

  &:hover {
    border-color: var(--el-color-primary);
    box-shadow: 0 2px 8px rgba(12, 140, 233, 0.15);
  }

  &.is-focus {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 2px rgba(12, 140, 233, 0.1);
  }
}

:deep(.el-textarea__inner) {
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border: 1px solid var(--form-border);

  &:focus {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 2px rgba(12, 140, 233, 0.1);
  }
}

/* Select 样式优化 */
:deep(.el-select) {
  .el-input__wrapper {
    border-radius: 6px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }
}
</style>

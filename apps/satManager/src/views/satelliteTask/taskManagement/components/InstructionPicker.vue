<template>
  <div class="instruction-picker-container">
    <Tabs
      v-loading="isLoading"
      element-loading-text="拼命加载中..."
      class="tab-container"
      tab-position="left"
      v-model="currentInsType"
      @tab-click="onCurrentInsTypeChange"
    >
      <TabPane
        v-for="item in insTypes"
        :key="item"
        :name="item"
        :label="item"
      >
        <el-card shadow="never" :body-style="{ padding: '0px' }">
          <!-- 指令搜索框 -->
          <div class="ins-search-container">
            <p>指令查询</p>
            <el-input
              v-model="searchContent"
              @input="queryInsListByName"
              placeholder="请输入指令名称"
            />
          </div>

          <!--  指令选择Table -->
          <el-table
            :data="insList"
            stripe
            size="small"
            empty-text="暂无数据..."
            :height="tableHeight"
            show-overflow="tooltip"
            class="ins-table"
          >
            <el-table-column label="指令代号" align="center" width="70">
              <template #default="{ row }">
                <div
                  v-text="row.code"
                  @dblclick="onInsSelected(row)"
                  style="cursor: pointer"
                />
              </template>
            </el-table-column>

            <el-table-column
              label="星上代号"
              prop="fileCode"
              align="center"
              width="70"
            />

            <el-table-column label="指令名称" align="center" min-width="200">
              <template #default="{ row }">
                <div
                  v-text="row.name"
                  :class="{ instructionDisabled: row.isDisable }"
                  @dblclick="onInsSelected(row)"
                  style="cursor: pointer"
                />
              </template>
            </el-table-column>

            <el-table-column
              v-if="isShowInsContent"
              label="指令数据 "
              align="center"
              min-width="100"
            >
              <template #default="{ row }">
                <div
                  v-text="row.content"
                  @dblclick="onInsSelected(row)"
                  style="cursor: pointer"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </TabPane>

      <!-- 自定义注入数据 -->
      <TabPane
        style="padding: 15px"
        name="自定义注入数据"
        label="自定义注入数据"
        key="自定义注入数据"
      >
        <el-form label-width="75px" size="medium">
          <el-form-item label="数据类型:">
            <el-select v-model="dataBlock.type">
              <el-option :key="3" label="程控指令块" :value="3" />
              <el-option :key="4" label="程控数据块" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item label="数据描述:">
            <el-input size="medium" v-model="dataBlock.description" />
          </el-form-item>
          <el-form-item label="数据内容:">
            <el-input
              type="textarea"
              :rows="15"
              v-model="dataBlock.content"
              placeholder="请输入遥测注入数据"
            />
          </el-form-item>
        </el-form>
        <div style="float: right">
          <el-button type="primary" size="small" @click="addDataBlock">
            确认添加
          </el-button>
        </div>
      </TabPane>

      <!-- 批量添加指令 -->
      <TabPane
        style="padding: 15px"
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
                :rows="6"
                :autosize="{ minRows: 2, maxRows: 7 }"
              />
            </el-form-item>
          </el-form>
          <vxe-table
            align="center"
            :data="tableData"
            max-height="50%"
            show-overflow
            style="margin-bottom: 15px"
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
        <div style="float: right">
          <el-button type="primary" size="small" @click="addBatchInstruction">
            添加指令
          </el-button>
        </div>
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { instructionApi, instructionControllerApiInstruction } from '@satManager/utils/generatedRequest'

import { computed, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { TabPane, Tabs } from '@monorepo/ui'


const props = defineProps<{
  satelliteId: string
  isShowInsContent?: boolean
  tableHeight?: number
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

const dataBlock = ref({
  description: '',
  type: 3,
  content: '',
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

    const res = await instructionControllerApiInstruction.instructionControllerQueryInstructionGroupBySatelliteId({
      satelliteId: props.satelliteId,
    })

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
    // insTypeInsListMap.value = result.info
    // insTypes.value = Object.keys(insTypeInsListMap.value)

    // 临时数据，实际需要调用 API
    insTypeInsListMap.value = {}
    insTypes.value = []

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
  insList.value = insTypeInsListMap.value[currentInsType.value] || []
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
          ins.name?.indexOf(insName) !== -1 ||
          ins.code?.includes(insName) ||
          ins.fileCode?.includes(insName)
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
})
</script>

<style lang="scss" scoped>
.tab-container {
  height: 100% !important;
}
.instruction-picker-container {
  height: 80vh;
}

/* 标红被禁用的指令 */
.instructionDisabled {
  width: 100%;
  height: 100%;
  color: darkred;
}

/* 指令搜索框 */
.ins-search-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  height: 30px;

  p {
    font-size: 13px;
    font-weight: bold;
    color: #515a6e;
    vertical-align: middle;
    margin-right: 2%;
  }

  .el-input {
    width: 85%;

    input {
      height: 36px;
      width: 100%;
    }
  }
}

/* 指令table */
.ins-table {
  :deep(td) {
    .cell {
      height: 100%;
      padding: 0 !important;
      user-select: none;
      cursor: pointer;

      div {
        height: 100%;
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }
  }
}

/* el-tabs样式 */
:deep(.el-tabs__header) {
  height: 100%;
  min-width: 100px;
  margin-right: 1px !important;

  .el-tabs__nav-wrap {
    padding: 0 !important;
  }

  .el-tabs__nav-prev,
  .el-tabs__nav-next {
    display: none;
  }

  .el-tabs__nav {
    height: 100%;
    overflow-y: scroll;
  }
}

:deep(.el-tabs__content) {
  height: 99%;
  .batch-ins-pane {
    height: 100%;
    .batch-ins-pane-scroll {
      height: calc(100% - 60px);
      overflow: auto;
    }
  }
}
/* el-tabs中的选项item */
:deep(.el-tabs__item) {
  color: gray;
  font-size: 12px;
  text-align: center !important;
}
</style>

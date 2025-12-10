<template>
  <div class="template-display">
    <el-collapse
      v-if="templateDetail"
      v-model="activeCollapseItems"
      @change="onCollapseChange"
    >
      <el-collapse-item
        v-for="blockCategory in templateDetail.blockCategoryList"
        :key="blockCategory.id"
        :name="blockCategory.id"
      >
        <template #title>
          <div
            style="
              font-weight: bold;
              font-size: 14px;
              display: flex;
              justify-content: space-between;
              width: 96%;
            "
          >
            <span>
              {{
                getBlockCategoryLabel(blockCategory.type) +
                '_' +
                blockCategory.name
              }}
            </span>
            <Button
              v-if="
                blockCategory.type ===
                enums.blockCategory.INSTRUCTION_BLOCK.value
              "
              type="primary"
              link
              size="small"
              @click.stop="onCustomDialogOpen(blockCategory)"
            >
              自定义输入
            </Button>
          </div>
        </template>

        <!-- 指令块内容显示 -->
        <div
          v-if="
            blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value
          "
        >
          <vxe-table
            :key="uuid"
            :data="blockCategory.instructionBlockCategoryDetailList"
            :edit-config="{ trigger: 'click', mode: 'cell' }"
            border
            keep-source
            show-overflow
            align="center"
            style="width: 100%"
          >
            <vxe-column type="seq" title="序号" width="50" />
            <vxe-column field="offsetTimeType" title="星时偏移基准" width="150">
              <template #default="{ row }">
                <el-select v-model="row.offsetTimeType" style="width: 100%">
                  <el-option
                    v-for="item in offsetTimeType"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
              <template #edit="{ row }">
                <el-select v-model="row.offsetTimeType" style="width: 100%">
                  <el-option
                    v-for="item in offsetTimeType"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
            </vxe-column>
            <vxe-column field="offsetTime" title="星时偏移量" width="100">
              <template #default="{ row }">
                <el-input
                  v-model="row.offsetTime"
                  suffix-icon="ArrowDown"
                  style="width: 100%"
                  readonly
                />
              </template>
              <template #edit="{ row }">
                <el-input v-model="row.offsetTime" />
              </template>
            </vxe-column>
            <vxe-column field="description" title="描述" min-width="240" />
            <vxe-column field="name" title="内容" min-width="200">
              <!-- 非编辑模式 -->
              <template #default="{ row }">
                <!-- 固定指令 -->
                <div
                  v-if="
                    row.instructionType ===
                    enums.userOptionType.FIXED_VALUE.value
                  "
                >
                  <span>{{ row.instructionOption }}</span>
                </div>
                <!-- 可选指令 -->
                <div
                  v-if="
                    row.instructionType ===
                    enums.userOptionType.SELECTABLE_VALUE.value
                  "
                >
                  <el-select
                    v-model="userOptions[row.id]"
                    style="width: 100%"
                    @change="(val) => onUserOptionsChange(val, row)"
                  >
                    <el-option
                      v-for="item in getSelectOptions(row.instructionOption)"
                      :key="item"
                      :label="item"
                      :value="item"
                    />
                  </el-select>
                </div>
                <!-- 用户自定义输入 -->
                <div
                  v-if="
                    row.instructionType ===
                    enums.userOptionType.INPUT_VALUE.value
                  "
                >
                  <el-input
                    v-model="userOptions[row.id]"
                    @input="(val) => onUserOptionChange(val, row)"
                  />
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>

        <!-- 数据块内容显示 -->
        <div
          v-else-if="
            blockCategory.type === enums.blockCategory.DATA_BLOCK.value
          "
        >
          <div
            v-for="(
              categoryType, index
            ) in blockCategory.dataBlockInstructionCategoryTypeList"
            :key="categoryType.id"
          >
            <div>数据块内容{{ index }}：{{ categoryType.description }}</div>
            <div>虚拟信道号：{{ categoryType.channelCode }}</div>
            <div>
              星时偏移基准：{{
                getOffsetTimeLabel(categoryType.offsetTimeType)
              }}
            </div>
            <div>星时偏移量：{{ categoryType.offsetTime }}</div>
            <vxe-table
              :key="uuid"
              :data="categoryType.dataBlockType.dataBlockTypeDetailList"
              :edit-config="{ trigger: 'click', mode: 'cell' }"
              border
              keep-source
              show-overflow
              align="center"
            >
              <vxe-column type="seq" title="序号" width="50" />
              <vxe-column field="byteOffset" title="字节位置" width="80" />
              <vxe-column field="byteLength" title="字节长度" width="80" />
              <vxe-column field="description" title="描述" min-width="240" />
              <vxe-column field="name" title="内容" min-width="230">
                <!-- 非编辑模式 -->
                <template #default="{ row }">
                  <!-- 固定数据块 -->
                  <div
                    v-if="
                      row.valueType === enums.userOptionType.FIXED_VALUE.value
                    "
                  >
                    <span>{{ row.valueOption }}</span>
                  </div>
                  <!-- 可选数据块 -->
                  <div
                    v-if="
                      row.valueType ===
                      enums.userOptionType.SELECTABLE_VALUE.value
                    "
                  >
                    <el-select
                      v-model="userOptions[row.id]"
                      placeholder="请选择可选数据"
                      style="width: 100%"
                      @change="(val) => onUserOptionsChange(val, row)"
                    >
                      <el-option
                        v-for="item in getSelectOptions(row.valueOption)"
                        :key="item"
                        :label="item"
                        :value="item"
                      />
                    </el-select>
                  </div>
                  <!-- 用户自定义输入 -->
                  <div
                    v-if="
                      row.valueType === enums.userOptionType.INPUT_VALUE.value
                    "
                  >
                    <el-input
                      v-model="userOptions[row.id]"
                      :placeholder="row.description"
                      @input="(val) => onUserOptionsChange(val, row)"
                    />
                  </div>
                </template>
              </vxe-column>
            </vxe-table>
            <el-divider />
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <el-dialog
      v-model="customDialog.isVisible"
      title="自定义模板内容"
      append-to-body
    >
      <el-input
        v-model="customDialog.content"
        :autosize="{ minRows: 20, maxRows: 20 }"
        :placeholder="customDialog.placeholder"
        type="textarea"
      />
      <template #footer>
        <div class="dialog-footer">
          <Button @click="customDialog.isVisible = false">取 消</Button>
          <Button type="primary" @click="onCustomDialogConfirm">确 定</Button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { reactive, ref, watch } from 'vue'

import {
  ElCollapse,
  ElCollapseItem,
  ElDivider,
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
} from 'element-plus'

import { Button } from '@monorepo/ui'
import { getRandomId } from '@monorepo/utils'

const props = defineProps<{
  templateDetail: any
}>()

const enums = {
  blockCategory: {
    INSTRUCTION_BLOCK: { value: 1, label: '指令块' },
    DATA_BLOCK: { value: 2, label: '数据块' },
  },
  offsetTimeType: {
    TASK_START_TIME: { value: 1, label: '任务开始时间' },
    TASK_END_TIME: { value: 2, label: '任务结束时间' },
  },
  userOptionType: {
    FIXED_VALUE: { value: 1 },
    SELECTABLE_VALUE: { value: 2 },
    INPUT_VALUE: { value: 3 },
    DATA_BLOCK: { value: 4 },
    ANGLE_CONVERT: { value: 5 },
    INSTRUCTION: { value: 6 },
  },
}

const offsetTimeType = [
  { label: '任务开始时间', value: 1 },
  { label: '任务结束时间', value: 2 },
]

const activeCollapseItems = ref<string[]>([])
const userOptions = reactive<Record<string, any>>({})
const uuid = ref('')

const customDialog = reactive({
  isVisible: false,
  content: '',
  blockCategory: null as any,
  placeholder:
    '-1200  对日定向地影期对地为禁能  5653AAAA\n' +
    '-620  相对程控序列0_双相机成像任务开始_610s  2C010066\n' +
    '-4  可见曝光时间2000ms  0F994C26\n' +
    '-2  紫外曝光时间4000ms  0D99984C\n' +
    'T0  可见光相机成像  0F1100AA\n' +
    '+1  紫外相机成像  0D1100AA\n' +
    '+181  可见光相机待机  0F3300AA\n' +
    '+182  紫外相机待机  0D3300AA\n' +
    '+183  相对程控序列1_成像任务结束  2C010166',
})

// 获取块类别标签
const getBlockCategoryLabel = (type: number) => {
  if (type === enums.blockCategory.INSTRUCTION_BLOCK.value) {
    return enums.blockCategory.INSTRUCTION_BLOCK.label
  }
  if (type === enums.blockCategory.DATA_BLOCK.value) {
    return enums.blockCategory.DATA_BLOCK.label
  }
  return '未知'
}

// 获取偏移时间标签
const getOffsetTimeLabel = (val: number) => {
  return val === 1
    ? enums.offsetTimeType.TASK_START_TIME.label
    : val === 2
      ? enums.offsetTimeType.TASK_END_TIME.label
      : ''
}

// 获取选择选项
const getSelectOptions = (jsonStr: string) => {
  try {
    return Object.keys(JSON.parse(jsonStr))
  } catch (e) {
    return []
  }
}

// 用户选项变化处理
const onUserOptionsChange = (value: any, object: any) => {
  userOptions[object.id] = value
}

// 用户选项变化处理（用于输入框）
const onUserOptionChange = (value: any, object: any) => {
  userOptions[object.id] = value
}

// 折叠面板变化处理
const onCollapseChange = () => {
  uuid.value = getRandomId()
}

// 自定义对话框打开
const onCustomDialogOpen = (blockCategory: any) => {
  customDialog.isVisible = true
  customDialog.content = ''
  customDialog.blockCategory = cloneDeep(blockCategory)
}

// 自定义对话框确认
const onCustomDialogConfirm = () => {
  const { content, blockCategory } = customDialog

  const type = blockCategory.type
  let categoryDetails
  if (type === enums.blockCategory.INSTRUCTION_BLOCK.value) {
    categoryDetails = blockCategory.instructionBlockCategoryDetailList = []

    const items = content.split('\n')
    items.forEach((item) => {
      item.match('(.*?)\\s+(.*?)\\s+(.*)(\\n?)')
      const timeOffset = RegExp.$1.replace('T0', '0')
      categoryDetails.push({
        description: RegExp.$2,
        instructionOption: RegExp.$3,
        instructionType: 1,
        offsetTimeType: 1,
        offsetTime: timeOffset,
      })
    })
  }
  const blockCategoryList = props.templateDetail.blockCategoryList
  const blockIndex = blockCategoryList.findIndex(
    (item: any) => item.id === blockCategory.id
  )
  blockCategoryList.splice(blockIndex, 1, blockCategory)

  ElMessage.success('指令模板临时变更成功！')
  customDialog.isVisible = false
}

// 展开全部折叠项
const activeAllCollapseItem = () => {
  if (
    props.templateDetail?.blockCategoryList &&
    props.templateDetail.blockCategoryList.length > 0
  ) {
    activeCollapseItems.value = props.templateDetail.blockCategoryList.map(
      (item: any) => item.id
    )
  }
}

// 重置数据
const resetData = () => {
  Object.keys(userOptions).forEach((key) => {
    delete userOptions[key]
  })
  activeAllCollapseItem()
}

// 获取用户选项
const getUserOptions = () => {
  return { ...userOptions }
}

// 设置用户选项
const setUserOptions = (options: Record<string, any>) => {
  Object.keys(userOptions).forEach((key) => {
    delete userOptions[key]
  })
  Object.assign(userOptions, options)
}

// 监听模板详情变化
watch(
  () => props.templateDetail,
  () => {
    activeAllCollapseItem()
  },
  { immediate: true }
)

defineExpose({
  getUserOptions,
  setUserOptions,
  resetData,
  userOptions,
})
</script>

<style scoped lang="scss">
.template-display {
  :deep(.el-collapse-item__content) {
    padding-bottom: 0;
  }
}
</style>

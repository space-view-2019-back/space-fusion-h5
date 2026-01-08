<template>
  <div class="template-display h-full overflow-auto p-5">
    <el-collapse
      v-if="templateDetail"
      v-model="activeItems"
      class="border-none"
    >
      <el-collapse-item
        v-for="blockCategory in templateDetail.blockCategoryList"
        :key="blockCategory.id"
        :name="blockCategory.id"
        class="mb-4 overflow-hidden rounded-lg border border-(--border-lighter) shadow-sm"
      >
        <template #title>
          <div
            class="flex flex-1 items-center justify-between pr-4 text-base font-bold text-(--text-primary)"
          >
            <span class="flex items-center gap-2">
              <el-tag size="small" effect="plain">
                {{ getBlockCategoryLabel(blockCategory.type) }}
              </el-tag>
              {{ blockCategory.name }}
            </span>
            <Button
              v-if="
                blockCategory.type ===
                enums.blockCategory.INSTRUCTION_BLOCK.value
              "
              type="primary"
              link
              size="small"
              @click.stop="handleCustomDialogOpen(blockCategory)"
            >
              自定义输入
            </Button>
          </div>
        </template>

        <div class="p-2">
          <!-- 指令块内容显示 -->
          <div
            v-if="
              blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value
            "
          >
            <vxe-table
              border
              round
              show-overflow
              keep-source
              align="center"
              :data="blockCategory.instructionBlockCategoryDetailList"
              :edit-config="{ trigger: 'click', mode: 'cell' }"
              :edit-rules="instructionBlockRules"
              class="w-full"
              :row-config="{ isHover: true }"
              :ref="
                (el: any) => {
                  if (!dataBlockTableRefs.value) {
                    dataBlockTableRefs.value = {}
                  }
                  if (el) {
                    dataBlockTableRefs.value[blockCategory.id] = el
                  } else {
                    // 组件卸载时清理引用
                    if (dataBlockTableRefs.value) {
                      delete dataBlockTableRefs.value[blockCategory.id]
                    }
                  }
                }
              "
            >
              <vxe-column type="seq" title="序号" width="60" />

              <vxe-column title="星时偏移基准" min-width="140">
                <template #default="{ row }">
                  <Select
                    v-model="row.offsetTimeType"
                    size="small"
                    class="w-full"
                  >
                    <SelectOption
                      v-for="item in offsetTimeOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </Select>
                </template>
                <template #edit="{ row }">
                  <Select
                    v-model="row.offsetTimeType"
                    size="small"
                    class="w-full"
                  >
                    <SelectOption
                      v-for="item in offsetTimeOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </Select>
                </template>
              </vxe-column>

              <vxe-column title="星时偏移量" min-width="120">
                <template #default="{ row }">
                  <el-input v-model="row.offsetTime" size="small" />
                </template>
                <template #edit="{ row }">
                  <el-input v-model="row.offsetTime" size="small" />
                </template>
              </vxe-column>

              <vxe-column
                field="description"
                title="描述"
                min-width="200"
                show-overflow
              />

              <vxe-column field="content" title="内容" min-width="280">
                <template #default="{ row }">
                  <!-- Fixed Value -->
                  <div
                    v-if="
                      row.instructionType ===
                      enums.userOptionType.FIXED_VALUE.value
                    "
                    class="text-(--text-regular)"
                  >
                    {{ row.instructionOption }}
                  </div>
                  <!-- Selectable -->
                  <div
                    v-else-if="
                      row.instructionType ===
                      enums.userOptionType.SELECTABLE_VALUE.value
                    "
                  >
                    <el-select
                      v-model="userOptions[row.id]"
                      size="small"
                      class="w-full"
                      :placeholder="
                        row.instructionDefault
                          ? `选填，默认值：${row.instructionDefault}`
                          : '必填'
                      "
                    >
                      <el-option
                        v-for="item in getSelectOptions(row.instructionOption)"
                        :key="item"
                        :label="item"
                        :value="item"
                      />
                    </el-select>
                  </div>
                  <!-- Input Value -->
                  <div
                    v-else-if="
                      row.instructionType ===
                      enums.userOptionType.INPUT_VALUE.value
                    "
                  >
                    <el-input
                      v-model="userOptions[row.id]"
                      size="small"
                      :placeholder="
                        row.instructionDefault
                          ? `选填，默认值：${row.instructionDefault}`
                          : '必填'
                      "
                    />
                  </div>
                </template>
                <template #edit="{ row }">
                  <!-- Selectable -->
                  <div
                    v-if="
                      row.instructionType ===
                      enums.userOptionType.SELECTABLE_VALUE.value
                    "
                  >
                    <el-select
                      v-model="userOptions[row.id]"
                      size="small"
                      class="w-full"
                      :placeholder="
                        row.instructionDefault
                          ? `选填，默认值：${row.instructionDefault}`
                          : '必填'
                      "
                    >
                      <el-option
                        v-for="item in getSelectOptions(row.instructionOption)"
                        :key="item"
                        :label="item"
                        :value="item"
                      />
                    </el-select>
                  </div>
                  <!-- Input Value -->
                  <div
                    v-else-if="
                      row.instructionType ===
                      enums.userOptionType.INPUT_VALUE.value
                    "
                  >
                    <el-input
                      v-model="userOptions[row.id]"
                      size="small"
                      :placeholder="
                        row.instructionDefault
                          ? `选填，默认值：${row.instructionDefault}`
                          : '必填'
                      "
                    />
                  </div>
                  <!-- Fixed Value -->
                  <div
                    v-else-if="
                      row.instructionType ===
                      enums.userOptionType.FIXED_VALUE.value
                    "
                  >
                    <el-input
                      disabled
                      :value="row.instructionOption"
                      size="small"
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
              v-for="categoryType in blockCategory.dataBlockInstructionCategoryTypeList"
              :key="categoryType.id"
              class="mb-4 last:mb-0"
            >
              <!-- Header row above table -->
              <div
                class="mb-2 rounded-lg border border-(--border-lighter) bg-(--fill-base) p-2 shadow-sm"
              >
                <div class="flex items-center justify-between gap-4">
                  <div class="flex items-center gap-6">
                    <div class="flex items-center gap-2 whitespace-nowrap">
                      <span class="text-sm font-medium text-(--text-primary)">
                        偏移基准
                      </span>
                      <el-tag
                        size="small"
                        type="primary"
                        effect="dark"
                        class="font-medium"
                      >
                        {{ getOffsetTimeLabel(categoryType.offsetTimeType) }}
                      </el-tag>
                    </div>

                    <div class="flex items-center gap-2 whitespace-nowrap">
                      <span class="text-sm font-medium text-(--text-primary)">
                        偏移量
                      </span>
                      <el-input
                        v-model="categoryType.offsetTime"
                        size="small"
                        class="w-36"
                        placeholder="输入偏移量"
                      />
                    </div>
                  </div>

                  <div
                    class="flex items-center gap-2 rounded-md bg-(--fill-light) px-3 py-1.5 whitespace-nowrap"
                  >
                    <span class="text-sm font-medium text-(--text-primary)">
                      虚拟信道
                    </span>
                    <el-tag
                      size="small"
                      type="info"
                      effect="plain"
                      class="font-mono font-semibold"
                    >
                      {{ categoryType.channelCode }}
                    </el-tag>
                  </div>
                </div>
              </div>

              <!-- Table -->
              <div>
                <vxe-table
                  border
                  round
                  show-overflow
                  keep-source
                  align="center"
                  :data="categoryType.dataBlockType.dataBlockTypeDetailList"
                  :edit-config="{ trigger: 'click', mode: 'cell' }"
                  :edit-rules="dataBlockRules"
                  class="w-full"
                  :row-config="{ isHover: true }"
                  :header-cell-style="{
                    background: 'var(--fill-light)',
                    color: 'var(--text-primary)',
                    fontWeight: 'bold',
                  }"
                  :ref="
                    (el: any) => {
                      if (!dataBlockTableRefs.value) {
                        dataBlockTableRefs.value = {}
                      }
                      if (el) {
                        dataBlockTableRefs.value[categoryType.id] = el
                      } else {
                        // 组件卸载时清理引用
                        if (dataBlockTableRefs.value) {
                          delete dataBlockTableRefs.value[categoryType.id]
                        }
                      }
                    }
                  "
                >
                  <vxe-column type="seq" title="序号" width="60" />
                  <vxe-column
                    field="byteOffset"
                    title="字节偏移量"
                    min-width="110"
                  />
                  <vxe-column
                    field="byteLength"
                    title="字节长度"
                    min-width="110"
                  />
                  <vxe-column
                    field="description"
                    title="描述"
                    min-width="220"
                    show-overflow
                  />

                  <vxe-column field="content" title="内容" min-width="300">
                    <template #default="{ row }">
                      <!-- Fixed / Instruction -->
                      <span
                        v-if="isFixedOrInstruction(row.valueType)"
                        class="inline-block max-w-full truncate rounded border border-(--border-lighter) bg-(--fill-light) px-2 py-0.5 font-mono text-xs font-semibold text-(--text-primary)"
                      >
                        {{ row.valueOption }}
                      </span>

                      <!-- Selectable / Angle Convert -->
                      <div
                        v-else-if="isSelectableOrAngle(row.valueType)"
                        class="flex items-center"
                      >
                        <span class="mr-2 text-xs text-(--text-secondary)">
                          {{
                            row.valueType ===
                            enums.userOptionType.SELECTABLE_VALUE.value
                              ? '选项'
                              : '角度'
                          }}
                        </span>
                        <el-select
                          v-model="userOptions[row.id]"
                          size="small"
                          class="flex-1"
                          :placeholder="
                            row.valueDefault
                              ? `默认：${row.valueDefault}`
                              : '必填项'
                          "
                        >
                          <el-option
                            v-for="option in row.valueOptionList"
                            :key="option.value"
                            :label="option.label"
                            :value="option.value"
                          />
                        </el-select>
                      </div>

                      <!-- Input / Data Block -->
                      <div
                        v-else-if="isInputOrDataBlock(row.valueType)"
                        class="flex items-center"
                      >
                        <span class="mr-2 text-xs text-(--text-secondary)">
                          {{
                            row.valueType ===
                            enums.userOptionType.INPUT_VALUE.value
                              ? '输入'
                              : '数据块'
                          }}
                        </span>
                        <el-input
                          v-model="userOptions[row.id]"
                          size="small"
                          class="flex-1"
                          :placeholder="
                            (row.valueDefault
                              ? `默认:${row.valueDefault}`
                              : '必填') + '(HEX)'
                          "
                        />
                      </div>
                    </template>
                    <template #edit="{ row }">
                      <!-- Selectable / Angle Convert -->
                      <div
                        v-if="isSelectableOrAngle(row.valueType)"
                        class="flex items-center"
                      >
                        <span class="mr-2 text-xs text-(--text-secondary)">
                          {{
                            row.valueType ===
                            enums.userOptionType.SELECTABLE_VALUE.value
                              ? '选项'
                              : '角度'
                          }}
                        </span>
                        <el-select
                          v-model="userOptions[row.id]"
                          size="small"
                          class="flex-1"
                          :placeholder="
                            row.valueDefault
                              ? `默认：${row.valueDefault}`
                              : '必填项'
                          "
                        >
                          <el-option
                            v-for="option in row.valueOptionList"
                            :key="option.value"
                            :label="option.label"
                            :value="option.value"
                          />
                        </el-select>
                      </div>

                      <!-- Input / Data Block -->
                      <div
                        v-else-if="isInputOrDataBlock(row.valueType)"
                        class="flex items-center"
                      >
                        <span class="mr-2 text-xs text-(--text-secondary)">
                          {{
                            row.valueType ===
                            enums.userOptionType.INPUT_VALUE.value
                              ? '输入'
                              : '数据块'
                          }}
                        </span>
                        <el-input
                          v-model="userOptions[row.id]"
                          size="small"
                          class="flex-1"
                          :placeholder="
                            (row.valueDefault
                              ? `默认:${row.valueDefault}`
                              : '必填') + '(HEX)'
                          "
                        />
                      </div>

                      <!-- Fixed / Instruction -->
                      <div v-else-if="isFixedOrInstruction(row.valueType)">
                        <el-input
                          disabled
                          :value="row.valueOption"
                          size="small"
                        />
                      </div>
                    </template>
                  </vxe-column>
                </vxe-table>
              </div>
            </div>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <!-- Custom Dialog -->
    <el-dialog
      title="自定义模板内容"
      v-model="customDialog.isVisible"
      width="600px"
      align-center
    >
      <el-input
        type="textarea"
        :autosize="{ minRows: 10, maxRows: 20 }"
        :placeholder="customDialog.placeholder"
        v-model="customDialog.content"
        class="font-mono"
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

import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  toRefs,
  watch,
  watchEffect,
} from 'vue'

import {
  ElCollapse,
  ElCollapseItem,
  ElDialog,
  ElInput,
  ElMessage,
  ElTag,
} from 'element-plus'

import { Button, Select, SelectOption } from '@monorepo/ui'

const props = defineProps<{
  templateDetail: any
}>()

const activeItems = ref<string[]>([])

// 表格引用 - 必须在 watch 之前定义
const dataBlockTableRefs = ref<Record<string, any>>({})

// 添加调试日志，检查 templateDetail 的值
watch(
  () => props.templateDetail,
  (newVal, oldVal) => {
    if (newVal && newVal.blockCategoryList) {
      activeItems.value = newVal.blockCategoryList.map((e: any) => e.id)

      // 清理旧的表格引用，只保留当前数据中存在的引用
      if (oldVal && oldVal.blockCategoryList) {
        const newIds = new Set(newVal.blockCategoryList.map((e: any) => e.id))
        const oldIds = oldVal.blockCategoryList.map((e: any) => e.id)

        // 清理不再存在的 blockCategory 引用
        oldIds.forEach((id: string) => {
          if (!newIds.has(id) && dataBlockTableRefs.value[id]) {
            delete dataBlockTableRefs.value[id]
          }
        })

        // 对于数据块，还需要清理 categoryType 的引用（数据块的 type 是 2）
        oldVal.blockCategoryList.forEach((blockCategory: any) => {
          if (blockCategory.type === 2) {
            // 数据块类型
            blockCategory.dataBlockInstructionCategoryTypeList?.forEach(
              (categoryType: any) => {
                if (
                  !newIds.has(blockCategory.id) &&
                  dataBlockTableRefs.value[categoryType.id]
                ) {
                  delete dataBlockTableRefs.value[categoryType.id]
                }
              }
            )
          }
        })
      }
    } else {
      // 如果新数据为空，清理所有引用
      dataBlockTableRefs.value = {}
    }
  },
  { immediate: true, deep: true }
)

// 使用 watchEffect 来监听 templateDetail 的变化
watchEffect(() => {
  if (props.templateDetail && props.templateDetail.blockCategoryList) {
    activeItems.value = props.templateDetail.blockCategoryList.map(
      (e: any) => e.id
    )
  }
})

// 在组件挂载后再次检查 templateDetail
onMounted(() => {
  // 如果 templateDetail 有值，但 activeItems 为空，手动设置 activeItems
  if (
    props.templateDetail &&
    props.templateDetail.blockCategoryList &&
    activeItems.value.length === 0
  ) {
    activeItems.value = props.templateDetail.blockCategoryList.map(
      (e: any) => e.id
    )
  }
})

const userOptions = reactive<Record<string, any>>({})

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

const offsetTimeOptions = [
  { value: 1, label: '任务开始时间' },
  { value: 2, label: '任务结束时间' },
]

// Helpers
const getBlockCategoryLabel = (type: number) => {
  return type === 1 ? '指令块' : type === 2 ? '数据块' : '未知'
}

const getOffsetTimeLabel = (val: number) => {
  return val === 1 ? '任务开始时间' : val === 2 ? '任务结束时间' : ''
}

const getSelectOptions = (jsonStr: string) => {
  try {
    return Object.keys(JSON.parse(jsonStr))
  } catch (e) {
    return []
  }
}

const isFixedOrInstruction = (type: number) =>
  type === enums.userOptionType.FIXED_VALUE.value ||
  type === enums.userOptionType.INSTRUCTION.value

const isSelectableOrAngle = (type: number) =>
  type === enums.userOptionType.SELECTABLE_VALUE.value ||
  type === enums.userOptionType.ANGLE_CONVERT.value

const isInputOrDataBlock = (type: number) =>
  type === enums.userOptionType.INPUT_VALUE.value ||
  type === enums.userOptionType.DATA_BLOCK.value

const handleCustomDialogOpen = (blockCategory: any) => {
  customDialog.blockCategory = cloneDeep(blockCategory)
  customDialog.content = ''
  customDialog.isVisible = true
}

const isEmptyValue = (val: any) =>
  val === undefined ||
  val === null ||
  (typeof val === 'string' && val.trim() === '')

// 指令块的校验规则
const instructionBlockRules = computed(() => {
  const rules: any = {}

  // 为内容列添加校验规则
  rules.content = [
    {
      validator: ({ row }: any) => {
        // 检查是否是必填项
        if (
          (row.instructionType ===
            enums.userOptionType.SELECTABLE_VALUE.value ||
            row.instructionType === enums.userOptionType.INPUT_VALUE.value) &&
          isEmptyValue(row.instructionDefault)
        ) {
          // 检查用户是否已填写
          const userValue = userOptions[row.id]
          if (isEmptyValue(userValue)) {
            return new Error(
              `请填写指令块中「${row.description || '未命名参数'}」的必填内容`
            )
          }
        }
        return true
      },
      trigger: 'blur',
    },
  ]

  return rules
})

// 数据块的校验规则
const dataBlockRules = computed(() => {
  const rules: any = {}

  // 为内容列添加校验规则
  rules.content = [
    {
      validator: ({ row }: any) => {
        // 选项 / 角度类型：没有默认值时视为必填
        if (
          (row.valueType === enums.userOptionType.SELECTABLE_VALUE.value ||
            row.valueType === enums.userOptionType.ANGLE_CONVERT.value) &&
          isEmptyValue(row.valueDefault)
        ) {
          // 检查用户是否已填写
          const userValue = userOptions[row.id]
          if (isEmptyValue(userValue)) {
            return new Error(
              `请填写数据块中「${row.description || '未命名参数'}」的必填内容`
            )
          }
        }

        // 输入 / 数据块类型：没有默认值时视为必填
        if (
          (row.valueType === enums.userOptionType.INPUT_VALUE.value ||
            row.valueType === enums.userOptionType.DATA_BLOCK.value) &&
          isEmptyValue(row.valueDefault)
        ) {
          // 检查用户是否已填写
          const userValue = userOptions[row.id]
          if (isEmptyValue(userValue)) {
            return new Error(
              `请填写数据块中「${row.description || '未命名参数'}」的必填内容`
            )
          }
        }

        return true
      },
      trigger: 'blur',
    },
  ]

  return rules
})

const onCustomDialogConfirm = () => {
  const { content, blockCategory } = customDialog
  // Parsing logic from old code
  if (blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value) {
    const categoryDetails: any[] = []
    const items = content.split('\n')

    items.forEach((item) => {
      const match = item.match(/([0-9+\-T]+)\s+(.*?)\s+([0-9a-zA-Z]{8})(\n?)/)
      if (!match) return

      const timeOffset = match[1].replace('T0', '0')
      categoryDetails.push({
        description: match[2],
        instructionOption: match[3].toUpperCase(),
        instructionType: 1, // Fixed value?
        offsetTimeType: 1,
        offsetTime: timeOffset,
        id: Math.random().toString(36).substr(2, 9), // temp id
      })
    })
    blockCategory.instructionBlockCategoryDetailList = categoryDetails
  }

  // Update state
  if (props.templateDetail && props.templateDetail.blockCategoryList) {
    const index = props.templateDetail.blockCategoryList.findIndex(
      (item: any) => item.id === blockCategory.id
    )
    if (index !== -1) {
      props.templateDetail.blockCategoryList.splice(index, 1, blockCategory)
      ElMessage.success('指令模板临时变更成功！')
    }
  }
  customDialog.isVisible = false
}

// 展开全部折叠项
const activeAllCollapseItem = () => {
  if (
    props.templateDetail?.blockCategoryList &&
    props.templateDetail.blockCategoryList.length > 0
  ) {
    activeItems.value = props.templateDetail.blockCategoryList.map(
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
  // 在这里增加校验，如果是必填项，要抛出消息提醒用户填写
  const errors: string[] = []

  // 检查指令块的必填项
  if (props.templateDetail?.blockCategoryList) {
    props.templateDetail.blockCategoryList.forEach((blockCategory: any) => {
      // 检查指令块
      if (
        blockCategory.type === enums.blockCategory.INSTRUCTION_BLOCK.value &&
        blockCategory.instructionBlockCategoryDetailList
      ) {
        blockCategory.instructionBlockCategoryDetailList.forEach((row: any) => {
          // 检查是否是必填项
          if (
            (row.instructionType ===
              enums.userOptionType.SELECTABLE_VALUE.value ||
              row.instructionType === enums.userOptionType.INPUT_VALUE.value) &&
            isEmptyValue(row.instructionDefault)
          ) {
            // 检查用户是否已填写
            const userValue = userOptions[row.id]
            if (isEmptyValue(userValue)) {
              errors.push(
                `请填写指令块中「${row.description || '未命名参数'}」的必填内容`
              )
            }
          }
        })
      }

      // 检查数据块
      if (
        blockCategory.type === enums.blockCategory.DATA_BLOCK.value &&
        blockCategory.dataBlockInstructionCategoryTypeList
      ) {
        blockCategory.dataBlockInstructionCategoryTypeList.forEach(
          (categoryType: any) => {
            if (
              categoryType.dataBlockType &&
              categoryType.dataBlockType.dataBlockTypeDetailList
            ) {
              categoryType.dataBlockType.dataBlockTypeDetailList.forEach(
                (row: any) => {
                  // 选项 / 角度类型：没有默认值时视为必填
                  if (
                    (row.valueType ===
                      enums.userOptionType.SELECTABLE_VALUE.value ||
                      row.valueType ===
                        enums.userOptionType.ANGLE_CONVERT.value) &&
                    isEmptyValue(row.valueDefault)
                  ) {
                    // 检查用户是否已填写
                    const userValue = userOptions[row.id]
                    if (isEmptyValue(userValue)) {
                      errors.push(
                        `请填写数据块中「${row.description || '未命名参数'}」的必填内容`
                      )
                    }
                  }

                  // 输入 / 数据块类型：没有默认值时视为必填
                  if (
                    (row.valueType === enums.userOptionType.INPUT_VALUE.value ||
                      row.valueType ===
                        enums.userOptionType.DATA_BLOCK.value) &&
                    isEmptyValue(row.valueDefault)
                  ) {
                    // 检查用户是否已填写
                    const userValue = userOptions[row.id]
                    if (isEmptyValue(userValue)) {
                      errors.push(
                        `请填写数据块中「${row.description || '未命名参数'}」的必填内容`
                      )
                    }
                  }
                }
              )
            }
          }
        )
      }
    })
  }

  // 如果有错误，显示错误消息
  if (errors.length > 0) {
    ElMessage.error(errors[0]) // 只显示第一个错误，避免消息过多
    throw new Error(errors[0])
  }

  return { ...userOptions }
}

// 设置用户选项
const setUserOptions = (options: Record<string, any>) => {
  Object.keys(userOptions).forEach((key) => {
    delete userOptions[key]
  })
  Object.assign(userOptions, options)
}

defineExpose({
  getUserOptions,
  setUserOptions,
  resetData,
  userOptions,
})
</script>

<style scoped lang="scss">
.template-display {
  background-color: var(--fill-base);

  :deep(.el-collapse-item__header) {
    background-color: var(--fill-base);
    border-bottom: 1px solid var(--border-lighter);
    padding-left: 16px;
    height: 56px;
  }

  :deep(.el-collapse-item__content) {
    padding: 0;
    background-color: var(--fill-base);
  }

  :deep(.vxe-table--render-default .vxe-body--row.row--hover) {
    background-color: var(--fill-light);
  }
}
</style>

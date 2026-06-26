<template>
  <Form ref="formRef" :model="form" :label-width="80" :rules="rules">
    <FormItem label="卫星" prop="satelliteId" v-if="showType !== 'detail'">
      <Select
        v-model="form.satelliteId"
        placeholder="请选择卫星"
        class="w-full"
        disabled
      >
        <SelectOption
          v-for="item in satelliteList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </Select>
    </FormItem>

    <CustomFormItem
      label="名称"
      prop="name"
      v-model="form.name"
      form-type="input"
      required
      :input-full-width="true"
      :disabled="showType === 'detail'"
    />

    <CustomFormItem
      v-if="showType !== 'detail'"
      label="描述"
      prop="description"
      v-model="form.description"
      form-type="input"
      :input-full-width="true"
    />

    <CustomFormItem
      label="详情"
      form-type=""
      :input-full-width="true"
      prop="instructionBlockCategoryDetailList"
    >
      <div class="w-full">
        <div class="w-full" v-if="showType !== 'detail'">
          <Button type="primary" link @click="addInstruction">添加指令</Button>
        </div>

        <vxe-table
          :data="form.instructionBlockCategoryDetailList"
          align="center"
          height="480"
          :border="showType == 'detail' ? 'none' : 'inner'"
          :scroll-y="{ enabled: true, gt: 10 }"
          :row-config="{ drag: true }"
          :edit-config="
            showType !== 'detail'
              ? { trigger: 'click', mode: 'row', showStatus: true }
              : undefined
          "
        >
          <vxe-column
            title="时间基准"
            field="offsetTimeType"
            width="140"
            :edit-render="{}"
            class-name="show-column"
          >
            <template #default="{ row }">
              {{ row.offsetTimeType === 1 ? '任务开始时间' : '任务结束时间' }}
            </template>
            <template #edit="{ row }">
              <Select
                v-model="row.offsetTimeType"
                size="small"
                :disabled="showType === 'detail'"
              >
                <SelectOption :value="1" label="任务开始时间" />
                <SelectOption :value="2" label="任务结束时间" />
              </Select>
            </template>
          </vxe-column>
          <vxe-column
            title="时间偏移量"
            width="130"
            :drag-sort="showType !== 'detail'"
            class-name="cursor-move"
            :edit-render="{}"
          >
            <template #default="{ row }">
              <span class="ml-[10px]">{{ row.offsetTime }}</span>
            </template>
            <template #edit="{ row }">
              <Input
                v-model="row.offsetTime"
                size="small"
                :disabled="showType === 'detail'"
                class="ml-[10px]"
              />
            </template>
          </vxe-column>
          <vxe-column title="描述" field="description" :edit-render="{}">
            <template #default="{ row }">
              {{ row.description }}
            </template>
            <template #edit="{ row }">
              <Input
                v-model="row.description"
                size="small"
                :disabled="showType === 'detail'"
              />
            </template>
          </vxe-column>
          <vxe-column
            title="类型"
            width="120"
            v-if="showType !== 'detail'"
            :edit-render="{}"
            :show-overflow="false"
            class-name="show-column"
          >
            <template #default="{ row }">
              {{
                row.instructionType === 1
                  ? '固定值'
                  : row.instructionType === 2
                    ? '可选值'
                    : '自定义值'
              }}
            </template>
            <template #edit="{ row }">
              <Select v-model="row.instructionType" size="small">
                <SelectOption :value="1" label="固定值" />
                <SelectOption :value="2" label="可选值" />
                <SelectOption :value="3" label="自定义值" />
              </Select>
            </template>
          </vxe-column>
          <vxe-column
            title="内容"
            width="150"
            show-overflow="tooltip"
            :edit-render="{}"
          >
            <template #default="{ row }">
              <div v-if="row.instructionType === 1">
                <Button
                  type="primary"
                  link
                  @click="openInstructionSelectorForMain(row)"
                  :disabled="showType === 'detail'"
                >
                  <span v-if="!row.instructionOption">选择固定值</span>
                  <span
                    v-else
                    class="inline-block w-[140px] overflow-hidden text-ellipsis whitespace-nowrap"
                  >
                    {{ row.instructionOption }}
                  </span>
                </Button>
              </div>
              <div v-else-if="row.instructionType === 2">
                <Button
                  type="primary"
                  link
                  @click="openOptionsConfig(row)"
                  :disabled="showType === 'detail'"
                >
                  {{ showType === 'detail' ? '自选值' : '设置自选值' }}
                </Button>
              </div>
              <div v-else>
                {{ row.instructionOption }}
              </div>
            </template>
            <template #edit="{ row }">
              <div v-if="row.instructionType === 1">
                <Button
                  type="primary"
                  link
                  @click="openInstructionSelectorForMain(row)"
                >
                  <span v-if="!row.instructionOption">选择固定值</span>
                  <span
                    v-else
                    class="inline-block w-[140px] overflow-hidden text-ellipsis whitespace-nowrap"
                  >
                    {{ row.instructionOption }}
                  </span>
                </Button>
              </div>
              <div v-else-if="row.instructionType === 2">
                <Button type="primary" link @click="openOptionsConfig(row)">
                  {{ showType === 'detail' ? '自选值' : '设置自选值' }}
                </Button>
              </div>
              <div v-else>
                <Input
                  v-model="row.instructionOption"
                  size="small"
                  :disabled="showType === 'detail'"
                  placeholder="请输入16进制数据"
                  @input="(val) => onHexInput(val, row)"
                />
              </div>
            </template>
          </vxe-column>
          <vxe-column
            title="开放Api"
            width="100"
            v-if="showType !== 'detail'"
            :edit-render="{}"
          >
            <template #default="{ row }">
              <Switch v-model="row.openApi" size="small" disabled />
            </template>
            <template #edit="{ row }">
              <Switch v-model="row.openApi" size="small" />
            </template>
          </vxe-column>
          <vxe-column
            title="默认值"
            v-if="showType !== 'detail'"
            :edit-render="{}"
          >
            <template #default="{ row }">
              {{ row.instructionDefault }}
            </template>
            <template #edit="{ row }">
              <Select
                v-if="row.instructionType === 2"
                v-model="row.instructionDefault"
                placeholder="请选择默认值"
                size="small"
              >
                <SelectOption
                  v-for="item in getOptionsFromRow(row)"
                  :key="item.value"
                  :label="item.label"
                  :value="item.label"
                />
              </Select>
              <Input
                v-else-if="row.instructionType !== 1"
                v-model="row.instructionDefault"
                size="small"
              />
            </template>
          </vxe-column>
          <vxe-column title="操作" width="80" v-if="showType !== 'detail'">
            <template #default="{ rowIndex }">
              <Button type="danger" link @click="removeInstruction(rowIndex)">
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </CustomFormItem>

    <CustomFormItem :input-full-width="true" form-type="">
      <div class="w-full text-right">
        <Button @click="$emit('cancel')">取消</Button>
        <Button
          v-if="showType !== 'detail'"
          type="primary"
          :loading="loading"
          @click="onSubmit"
        >
          保存
        </Button>
      </div>
    </CustomFormItem>
  </Form>

  <!-- Option Config Dialog -->
  <Dialog
    v-model:visible="optionsConfigVisible"
    title="可选值"
    append-to-body
    width="50%"
  >
    <div class="mb-2" v-if="showType !== 'detail'">
      <Button @click="addOptionRow">新增</Button>
    </div>
    <vxe-table
      ref="optionsTableRef"
      :data="optionsTableData"
      height="320"
      border
    >
      <vxe-column type="seq" title="序号" width="60" />
      <vxe-column title="指令名称" field="label">
        <template #default="{ row }">
          <Input v-model="row.label" />
        </template>
      </vxe-column>
      <vxe-column title="指令内容" field="value">
        <template #default="{ row }">
          <div
            class="cursor-pointer text-blue-500"
            @click="openInstructionSelectorForOption(row)"
          >
            <span v-if="row.value">{{ row.value }}</span>
            <span v-else>选择指令</span>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="操作" width="80" v-if="showType !== 'detail'">
        <template #default="{ rowIndex }">
          <Button type="danger" link @click="removeOptionRow(rowIndex)">
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
    <div class="mt-4 flex justify-end">
      <Button @click="optionsConfigVisible = false">取 消</Button>
      <Button type="primary" @click="saveOptions" v-if="showType !== 'detail'">
        确 定
      </Button>
    </div>
  </Dialog>

  <!-- Instruction Selector Dialog -->
  <Dialog
    v-model:visible="instructionSelectorVisible"
    title="指令"
    append-to-body
    width="60%"
    append-to="body"
  >
    <div class="mb-2 flex w-full">
      <Input
        v-model="filterText"
        placeholder="筛选条件"
        clearable
        style="width: 100%"
      />
    </div>
    <vxe-table
      ref="instructionTableRef"
      :data="filterIndirectInstruction"
      height="400"
      align="center"
      show-footer
      show-overflow
      border
      :scroll-y="{ enabled: true, gt: 10 }"
      :row-config="{
        isHover: true,
      }"
    >
      <vxe-column type="seq" title="序号" width="60" />
      <vxe-column title="指令分类" field="category" width="100">
        <template #default="{ row }">
          <div>
            {{ row.category || '-' }}
          </div>
        </template>
      </vxe-column>
      <vxe-column title="代码" field="code" width="140" />
      <vxe-column title="指令名称" field="name" />
      <vxe-column title="指令内容" field="content" width="400" />
      <vxe-column title="操作" width="80" v-if="showType !== 'detail'">
        <template #default="{ row }">
          <Button type="primary" link @click="confirmInstructionSelection(row)">
            确认
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore, useUserStore } from '@common/store'
import { cloneDeep } from 'lodash-es'
import PinyinMatch from 'pinyin-match'

import { computed, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Input,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import instructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import Bus from '@/utils/eventbus'

const props = defineProps<{
  data: any
  showType: 'add' | 'edit' | 'detail'
}>()

const app = useAppStore()
const emit = defineEmits(['success', 'cancel'])

const rules = ref<any>({
  satelliteId: [{ required: true, message: '请选择卫星' }],
  name: [{ required: true, message: '请输入名称' }],
  description: [{ required: true, message: '请输入描述' }],
  instructionBlockCategoryDetailList: [
    { required: true, message: '请添加指令' },
  ],
})

const form = ref<any>({
  satelliteId: '',
  name: '',
  description: '',
  instructionBlockCategoryDetailList: [],
})

const loading = ref(false)

// --- Option Config Dialog State ---
const optionsConfigVisible = ref(false)
const optionsTableData = ref<any[]>([])
const currentMainRow = ref<any>(null) // The row in the main table being edited for options

// --- Instruction Selector Dialog State ---
const instructionSelectorVisible = ref(false)
const filterText = ref('')
const indirectInstructionList = ref<any[]>([])
const filteredIndirectInstructionList = ref<any[]>([])
const selectorContext = ref<{ target: any; prop: string } | null>(null)

const satelliteList = computed(() => {
  const result = Object.values(app.satelliteGroup)
    .map((group: any) => {
      return group.map((item: any) => {
        return {
          value: item.id,
          label: item.cnName,
        }
      })
    })
    .flat()
  return result
})

watch(
  () => props.data,
  (val) => {
    if (val) {
      form.value = JSON.parse(
        JSON.stringify({
          ...val,
          satelliteId: app.satellite?.id,
        })
      )
      if (!form.value.instructionBlockCategoryDetailList)
        form.value.instructionBlockCategoryDetailList = []
    }
  },
  { immediate: true, deep: true }
)

const addInstruction = () => {
  form.value.instructionBlockCategoryDetailList.push({
    offsetTimeType: 1,
    instructionType: 3, // Default custom
    openApi: false,
  })
}

const removeInstruction = (index: number) => {
  form.value.instructionBlockCategoryDetailList.splice(index, 1)
}

// --- Instruction Selector Logic ---

const fetchInstructions = async (satelliteId: string) => {
  if (!satelliteId) return
  try {
    const res =
      await instructionTemplateModel.getIndirectInstruction(satelliteId)
    if (res.status) {
      indirectInstructionList.value = res.info || []
      filteredIndirectInstructionList.value = cloneDeep(
        indirectInstructionList.value
      )
    }
  } catch (error) {
    console.error(error)
  }
}

const openInstructionSelectorForMain = async (row: any) => {
  selectorContext.value = { target: row, prop: 'instructionOption' }
  instructionSelectorVisible.value = true

  if (props.showType === 'detail' && row.instructionOption) {
    filterText.value = row.instructionOption
  } else {
    filterText.value = ''
  }

  await fetchInstructions(form.value.satelliteId)
}

const openInstructionSelectorForOption = async (optionRow: any) => {
  if (props.showType === 'detail') {
    filterText.value = optionRow.value
  } else {
    filterText.value = ''
  }

  selectorContext.value = { target: optionRow, prop: 'value' }
  instructionSelectorVisible.value = true

  await fetchInstructions(form.value.satelliteId)
}

const filterIndirectInstruction = computed(() => {
  const val = filterText.value
  if (!val) {
    return cloneDeep(indirectInstructionList.value)
  }

  return indirectInstructionList.value.filter((v) => {
    return (
      PinyinMatch.match(v?.category, val) ||
      PinyinMatch.match(v?.code, val) ||
      PinyinMatch.match(v?.name, val) ||
      PinyinMatch.match(v?.content, val)
    )
  })
})

const confirmInstructionSelection = (row: any) => {
  if (selectorContext.value) {
    selectorContext.value.target[selectorContext.value.prop] = row.content

    // @ts-ignore
    if (!selectorContext.value?.description) {
      // @ts-ignore
      selectorContext.value.target.description = row.name
    }
  }

  instructionSelectorVisible.value = false
}

// --- Options Config Logic ---

const getOptionsFromRow = (row: any) => {
  const arr: any[] = []
  if (row.instructionOption && row.instructionType === 2) {
    try {
      const data = JSON.parse(row.instructionOption)
      Object.keys(data).forEach((key) => {
        arr.push({
          label: key,
          value: data[key],
        })
      })
    } catch (e) {
      // ignore
    }
  }
  return arr
}

const openOptionsConfig = (row: any) => {
  currentMainRow.value = row
  optionsTableData.value = getOptionsFromRow(row)
  optionsConfigVisible.value = true
}

const addOptionRow = () => {
  optionsTableData.value.push({})
}

const removeOptionRow = (index: number) => {
  optionsTableData.value.splice(index, 1)
}

const saveOptions = () => {
  const obj: any = {}
  optionsTableData.value.forEach((v) => {
    if (v.label) {
      obj[v.label] = v.value || v.label
    }
  })

  currentMainRow.value.instructionOption = JSON.stringify(obj)
  optionsConfigVisible.value = false
}

// --- Main Submit Logic ---

const userStore = useUserStore()
const formRef = ref<any>(null)

const onHexInput = (val: any, row: any) => {
  if (typeof val === 'string') {
    row.instructionOption = val.replace(/[^0-9a-fA-F]/g, '')
  }
}

const onSubmit = async () => {
  await formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        if (!form.value.type) form.value.type = 1

        const payload = {
          ...form.value,
          createUserId: form.value.createUserId || userStore.userInfo?.id,
          updateUserId: userStore.userInfo?.id,
        }
        const res =
          await instructionTemplateModel.saveOrUpdateInstructionBlockTemplate(
            payload
          )
        if (res.status) {
          ElMessage.success('保存成功')
          emit('success')
        } else {
          ElMessage.error('保存失败')
        }
      } catch (e) {
        console.error(e)
        ElMessage.error('保存失败')
      } finally {
        setTimeout(() => {
          loading.value = false
        }, 300)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
:deep(.show-column) {
  overflow: visible !important;
  .vxe-cell {
    overflow: visible !important;
  }
}
:deep(.cursor-move) {
  .vxe-cell,
  .vxe-cell--wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>

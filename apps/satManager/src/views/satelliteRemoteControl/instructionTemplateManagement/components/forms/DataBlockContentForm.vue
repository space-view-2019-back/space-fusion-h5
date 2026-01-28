<template>
  <Form ref="formRef" :model="form" :label-width="100" :rules="rules">
    <FormItem label="卫星" v-if="showType !== 'detail'">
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

    <FormItem label="名称" required prop="name">
      <Input v-model="form.name" :disabled="showType === 'detail'" />
    </FormItem>

    <FormItem label="描述" v-if="showType !== 'detail'">
      <Input v-model="form.description" />
    </FormItem>

    <FormItem label="详情" prop="dataBlockTypeDetailList">
      <div
        class="flex w-full justify-end py-[5px]"
        v-if="showType !== 'detail'"
      >
        <Button type="primary" link @click="addField">添加数据</Button>
      </div>
      <vxe-table
        ref="instDataBloRef"
        :data="form.dataBlockTypeDetailList"
        :border="showType == 'detail' ? 'none' : 'inner'"
        height="300"
        size="small"
        align="center"
        class="mt-[5px] w-full"
        :row-config="{ isHover: true, drag: true }"
      >
        <vxe-column
          type="seq"
          title="序号"
          width="60"
          v-if="showType == 'detail'"
        />

        <vxe-column
          title="字节偏移量"
          field="byteOffset"
          width="120"
          :drag-sort="showType !== 'detail'"
          class-name="cursor-move"
        >
          <template #default="{ row }">
            <Input
              v-model="row.byteOffset"
              size="small"
              v-if="showType != 'detail'"
              class="ml-[10px]"
            />
            <span v-else>{{ row.byteOffset }}</span>
          </template>
        </vxe-column>
        <vxe-column title="字节长度" field="byteLength" width="90">
          <template #default="{ row }">
            <Input
              v-model="row.byteLength"
              size="small"
              v-if="showType != 'detail'"
            />
            <span v-else>{{ row.byteLength }}</span>
          </template>
        </vxe-column>
        <vxe-column
          title="描述"
          field="description"
          :min-width="showType == 'detail' ? 150 : 100"
        >
          <template #default="{ row }">
            <Input
              v-if="showType != 'detail'"
              v-model="row.description"
              size="small"
              :disabled="showType === 'detail'"
            />
            <span v-else>{{ row.description }}</span>
          </template>
        </vxe-column>
        <vxe-column
          title="类型"
          field="valueType"
          v-if="showType != 'detail'"
          width="120"
        >
          <template #default="{ row }">
            <Select
              v-model="row.valueType"
              size="small"
              placeholder="请选择类型"
            >
              <SelectOption
                v-for="item in blockType"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </Select>
          </template>
        </vxe-column>
        <vxe-column
          title="内容"
          :min-width="showType == 'detail' ? 150 : 100"
          show-overflow="tooltip"
        >
          <template #default="{ row }">
            <template v-if="Number(row.valueType) === 1">
              <Input
                v-if="showType != 'detail'"
                v-model="row.valueOption"
                size="small"
                placeholder="请输入16进制数据"
                @input="(val) => onHexInput(val, row)"
              />
              <span v-else>{{ row.valueOption }}</span>
            </template>
            <template v-if="Number(row.valueType) === 2">
              <Button @click="openOptionalValues(row)" size="small">
                {{ showType === 'detail' ? '自选值' : '设置可选值' }}
              </Button>
            </template>
            <template v-if="getIsShowInput(row)">
              <Input
                v-if="showType != 'detail'"
                v-model="row.valueOption"
                size="small"
                placeholder="请输入16进制数据"
                :disabled="showType === 'detail'"
                @input="(val) => onHexInput(val, row)"
              />

              <span v-else>{{ row.valueOption }}</span>
            </template>
          </template>
        </vxe-column>
        <vxe-column title="默认值" v-if="showType != 'detail'" width="130">
          <template #default="{ row }">
            <template v-if="Number(row.valueType) === 2">
              <Select
                v-model="row.valueDefault"
                placeholder="请选择默认值"
                size="small"
              >
                <SelectOption
                  v-for="item in formatArr(row)"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </Select>
            </template>
            <template v-else>
              <Input
                v-if="Number(row.valueType) !== 1"
                v-model="row.valueDefault"
                size="small"
              />
              <span v-else>-</span>
            </template>
          </template>
        </vxe-column>
        <vxe-column
          title="正则"
          field="valueRegex"
          :min-width="showType == 'detail' ? 150 : 100"
          v-if="showType != 'detail'"
        >
          <template #default="{ row }">
            <Input v-model="row.valueRegex" size="small" />
          </template>
        </vxe-column>
        <vxe-column
          title="单位"
          field="valueUnit"
          width="80"
          v-if="showType != 'detail'"
        >
          <template #default="{ row }">
            <Input v-model="row.valueUnit" size="small" />
          </template>
        </vxe-column>
        <vxe-column
          title="开放Api"
          field="openApi"
          width="80"
          v-if="showType != 'detail'"
        >
          <template #default="{ row }">
            <Switch v-model="row.openApi" size="small" />
          </template>
        </vxe-column>
        <vxe-column title="操作" width="150" v-if="showType != 'detail'">
          <template #default="{ row, rowIndex }">
            <div class="flex items-center justify-center">
              <Button type="danger" link @click="removeField(rowIndex)">
                删除
              </Button>
              <Button
                type="primary"
                link
                v-if="Number(row.valueType) === 6"
                class="ml-2"
                @click="openInstructionSelector(row)"
              >
                选择指令码
              </Button>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </FormItem>

    <FormItem>
      <div class="w-full text-right">
        <Button @click="$emit('cancel')" size="small">取消</Button>
        <Button
          type="primary"
          :loading="loading"
          @click="onSubmit"
          v-if="showType != 'detail'"
          size="small"
        >
          保存
        </Button>
      </div>
    </FormItem>
  </Form>

  <!-- Optional Values Dialog -->
  <Dialog
    v-model:visible="optionalValuesVisible"
    title="可选值"
    append-to-body
    width="50%"
  >
    <div class="mb-2" v-if="showType !== 'detail'">
      <Button @click="addOptionalValue">新增</Button>
    </div>
    <vxe-table
      ref="optionalValuesTableRef"
      :data="optionalValuesTableData"
      height="320"
      border
    >
      <vxe-column type="seq" title="序号" width="60" />
      <vxe-column title="名称" field="label">
        <template #default="{ row }">
          <Input
            v-model="row.label"
            size="small"
            :disabled="showType === 'detail'"
          />
        </template>
      </vxe-column>
      <vxe-column title="值" field="value">
        <template #default="{ row }">
          <Input
            v-model="row.value"
            size="small"
            :disabled="showType === 'detail'"
            @input="(val) => onHexInputValue(val, row)"
          />
        </template>
      </vxe-column>
      <vxe-column title="操作" width="80" v-if="showType !== 'detail'">
        <template #default="{ rowIndex }">
          <Button type="danger" link @click="removeOptionalValue(rowIndex)">
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
    <div class="mt-4 flex justify-end">
      <Button @click="optionalValuesVisible = false">取 消</Button>
      <Button
        type="primary"
        @click="saveOptionalValues"
        v-if="showType !== 'detail'"
      >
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
      :data="filterIndirectInstruction"
      height="400"
      align="center"
      border
      :scroll-y="{ enabled: true, gt: 0 }"
    >
      <vxe-column type="seq" title="序号" width="60" />
      <vxe-column title="指令分类" field="category" width="100">
        <template #default="{ row }">
          <div>{{ row.category || '-' }}</div>
        </template>
      </vxe-column>
      <vxe-column title="代码" field="code" width="140" />
      <vxe-column title="指令名称" field="name" />
      <vxe-column title="指令内容" field="content" width="400" />
      <vxe-column title="操作" width="80">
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

import { computed, nextTick, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import instructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import { instructionControllerApiInstruction } from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: string
}>()

const app = useAppStore()
const userStore = useUserStore()

const emit = defineEmits(['success', 'cancel'])
const formRef = ref<any>(null)

const form = ref<any>({
  satelliteId: '',
  name: '',
  description: '',
  dataBlockTypeDetailList: [],
})

const loading = ref(false)
const instDataBloRef = ref<any>(null)

// --- Constants ---
const blockType = [
  { value: 1, label: '固定值' },
  { value: 2, label: '可选值' },
  { value: 3, label: '自定义值' },
  { value: 4, label: '数据块' },
  { value: 5, label: '角度转换' },
  { value: 6, label: '指令码' },
]

const rules = ref<any>({
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  dataBlockTypeDetailList: [
    { required: true, message: '请输入详细信息', trigger: 'blur' },
  ],
})

// --- Watchers & Init ---
watch(
  () => props.data,
  (val) => {
    if (val) {
      // val.satelliteId = app.satellite?.id
      // form.value = cloneDeep(val)

      form.value = JSON.parse(
        JSON.stringify({
          ...val,
          satelliteId: app.satellite?.id,
        })
      )
      if (!form.value.dataBlockTypeDetailList) {
        form.value.dataBlockTypeDetailList = []
      }
      // Add temp _id for tracking if not present (though row index is usually enough, keeping logic consistent)
      form.value.dataBlockTypeDetailList.forEach((item: any, index: number) => {
        if (!item._id) item._id = index + 1
      })
    }
  },
  { immediate: true, deep: true }
)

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

// --- Main Table Logic ---
const addField = () => {
  form.value.dataBlockTypeDetailList.push({
    _id: form.value.dataBlockTypeDetailList.length + 1,
    valueType: 3, // Default to custom value or something reasonable
  })
  nextTick(() => {
    // Scroll to bottom if possible
  })
}

const regHex = /[^0-9a-fA-F]/g
const onHexInput = (val: any, row: any) => {
  if (row.valueType == 5) {
    return
  }

  if (typeof val === 'string') {
    row.valueOption = val.replace(regHex, '')
  }
}

const onHexInputValue = (val: any, row: any) => {
  if (typeof val === 'string') {
    row.value = val.replace(regHex, '')
  }
}

const removeField = (index: number) => {
  form.value.dataBlockTypeDetailList.splice(index, 1)
}

const getIsShowInput = (row: any) => {
  const type = Number(row.valueType)
  return type === 3 || type === 4 || type === 5 || type === 6
}

const formatArr = (row: any) => {
  const obj = row.valueOption
  const arr: any[] = []
  try {
    if (obj) {
      const newObj = JSON.parse(obj)
      Object.keys(newObj).forEach((key) => {
        const b = {
          label: key,
          value: newObj[key], // Use value as value, label as label
        }
        arr.push(b)
      })
    }
  } catch (e) {
    console.log(e)
  }
  return arr
}

// --- Optional Values Logic ---
const optionalValuesVisible = ref(false)
const optionalValuesTableData = ref<any[]>([])
const optionalValuesTableRef = ref<any>(null)
const currentDataRow = ref<any>(null)

const openOptionalValues = (row: any) => {
  currentDataRow.value = row
  optionalValuesTableData.value = formatArr(row)
  optionalValuesVisible.value = true
}

const addOptionalValue = () => {
  optionalValuesTableData.value.push({})
}

const removeOptionalValue = (index: number) => {
  optionalValuesTableData.value.splice(index, 1)
}

const saveOptionalValues = () => {
  const obj: any = {}
  optionalValuesTableData.value.forEach((v) => {
    if (v.label) {
      obj[v.label] = v.value
    }
  })
  if (currentDataRow.value) {
    currentDataRow.value.valueOption = JSON.stringify(obj)
  }
  optionalValuesVisible.value = false
}

// --- Instruction Selector Logic ---
const instructionSelectorVisible = ref(false)
const filterText = ref('')
const indirectInstructionList = ref<any[]>([])
const currentInstructionRow = ref<any>(null)

const fetchInstructions = async (satelliteId: string) => {
  if (!satelliteId) return
  try {
    // const res =
    //   await instructionTemplateModel.getIndirectInstruction(satelliteId)

    const res = (
      await instructionControllerApiInstruction.instructionControllerGetIndirectInstruction(
        {
          satelliteId,
        }
      )
    ).data

    console.log(res)
    if (res.status) {
      indirectInstructionList.value = res.info || []
    }
  } catch (error) {
    console.error(error)
  }
}

const openInstructionSelector = async (row: any) => {
  currentInstructionRow.value = row
  instructionSelectorVisible.value = true
  filterText.value = ''
  await fetchInstructions(form.value.satelliteId)
}

const filterIndirectInstruction = computed(() => {
  const val = filterText.value
  if (!val) {
    return cloneDeep(indirectInstructionList.value)
  }
  // return indirectInstructionList.value.filter(
  //   (v) =>
  //     v?.category?.includes(val) ||
  //     v?.code?.includes(val) ||
  //     v?.name?.includes(val) ||
  //     v?.content?.includes(val)
  // )

  return indirectInstructionList.value.filter((v) => {
    return (
      PinyinMatch.match(v?.category, val) ||
      PinyinMatch.match(v?.code, val) ||
      PinyinMatch.match(v?.name, val) ||
      PinyinMatch.match(v?.content, val)
    )
  })
})

const confirmInstructionSelection = (codeData: any) => {
  if (currentInstructionRow.value) {
    const row = currentInstructionRow.value
    row.description = `${codeData.code}_${codeData.name}`
    row.valueOption = codeData.content
    row.valueDefault = codeData.content
    row.byteLength = codeData.content.length / 2
  }
  instructionSelectorVisible.value = false
}

// --- Submit Logic ---
const checkDataBlockTypeDetailList = () => {
  let msg = ''
  form.value.dataBlockTypeDetailList.forEach((i: any) => {
    if (msg) return
    // Note: 0 is valid for offset
    if (
      (i.byteOffset === undefined || i.byteOffset === '') &&
      i.byteOffset !== 0
    ) {
      msg += (i.description || '未命名') + '【字节偏移量】不能为空; '
    }
    if (
      (i.byteLength === undefined || i.byteLength === '') &&
      i.byteOffset !== 0
    ) {
      msg += (i.description || '未命名') + '【字节长度】不能为空; '
    }
    switch (String(i.valueType)) {
      case '4': {
        // 数据块
        const dataBlockReg = /^[0-9a-fA-F]+$/
        if (!dataBlockReg.test(i.valueOption)) {
          msg += (i.description || '未命名') + '【内容】输入有误; '
        }
        break
      }
      case '5': {
        // 角度转换
        const angleReg = /^-?\d+(\.\d+)?$/
        if (!angleReg.test(i.valueOption)) {
          msg += (i.description || '未命名') + '【内容】输入有误; '
        }
        break
      }
      default:
        break
    }
  })
  if (msg) ElMessage.warning(msg)
  return Boolean(msg)
}

const onSubmit = async () => {
  if (checkDataBlockTypeDetailList()) return

  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        const payload = {
          ...form.value,
          createUserId: form.value.createUserId || userStore.userInfo?.id,
          updateUserId: userStore.userInfo?.id,
        }
        const res =
          await instructionTemplateModel.saveOrUpdateDataBlockContentTemplate(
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
        loading.value = false
      }
    }
  })
}
</script>

<style scoped lang="scss">
:deep(.cursor-move) {
  .vxe-cell,
  .vxe-cell--wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>

<template>
  <Dialog v-model:visible="dialogVisible" title="快速序列" width="60%">
    <Form
      ref="formRef"
      :model="props"
      :rules="rules"
      label-width="80px"
    >
      <FormItem label="序列名称" prop="name">
        <el-select
          :model-value="name"
          filterable
          allow-create
          clearable
          placement="bottom"
          placeholder="请选择或输入序列名称"
          @change="onSequenceNameChange"
        >
          <SelectOption
            v-for="item in sequenceOptions"
            :key="item.id"
            :label="item.name"
            :value="item.name"
          >
            <div class="sequence-option">
              <span class="detail">
                {{ item.name }}
                <span class="description">
                  {{ item.description }}
                </span>
              </span>
            </div>
          </SelectOption>
        </el-select>
        <span :class="isModify ? 'modify-tips' : 'create-tips'">
          {{
            isModify
              ? '当前操作将修改原有指令序列'
              : '当前操作将创建新的指令序列'
          }}
        </span>
      </FormItem>

      <FormItem label="序列描述">
        <el-input
          :model-value="description"
          placeholder="请输入序列描述"
          @update:model-value="onDescriptionChange"
        />
      </FormItem>

      <FormItem label="序列内容">
        <div class="w-full">
          <vxe-table
            :data="data"
            empty-text="暂无数据..."
            size="small"
            :border="false"
            :row-config="{ height: 40 }"
            :height="300"
            show-overflow="tooltip"
          >
            <vxe-column type="seq" title="序号" align="center" width="50" />
            <vxe-column title="指令类型" align="center" width="80">
              <template #default="{ row }">
                {{ getInstructionTypeLabel(row.type) }}
              </template>
            </vxe-column>
            <vxe-column
              field="code"
              title="指令代号"
              align="center"
              min-width="75"
            />
            <vxe-column
              field="name"
              title="指令名称"
              align="center"
              min-width="100"
            />
            <vxe-column
              field="content"
              title="指令数据"
              align="center"
              min-width="120"
            />
          </vxe-table>
        </div>
      </FormItem>
    </Form>

    <template #footer>
      <Button @click="handleCancel" size="small">取 消</Button>
      <Button type="primary" @click="handleSave" size="small">保存序列</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { Button, Dialog, Form, FormItem, Select, SelectOption } from '@monorepo/ui'

import enums from '../enums/enums'

interface Props {
  visible: boolean
  name: string
  description: string
  data: any[]
  isModify: boolean
  sequenceOptions: any[]
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  name: '',
  description: '',
  data: () => [],
  isModify: false,
  sequenceOptions: () => [],
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'update:name': [value: string]
  'update:description': [value: string]
  change: [sequenceName: string]
  save: []
  cancel: []
}>()

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const formRef = ref()
const rules = {
  name: [{ required: true, message: '请选择或输入序列名称', trigger: 'change' }],
}

/**
 * 序列名称变更处理
 */
const onSequenceNameChange = (sequenceName: string) => {
  emit('update:name', sequenceName)
  emit('change', sequenceName)
}

/**
 * 序列描述变更处理
 */
const onDescriptionChange = (value: string) => {
  emit('update:description', value)
}

/**
 * 获取指令类型标签
 */
const getInstructionTypeLabel = (type: number) => {
  const typeKey = Object.keys(enums.instructionType).find(
    (key) =>
      enums.instructionType[key as keyof typeof enums.instructionType].value ===
      type
  )
  if (typeKey) {
    return enums.instructionType[typeKey as keyof typeof enums.instructionType]
      .label
  }
  return ''
}

/**
 * 保存序列
 */
const handleSave = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      emit('save')
    }
  })
}

/**
 * 取消操作
 */
const handleCancel = () => {
  emit('cancel')
  dialogVisible.value = false
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.sequence-option {
  display: flex;
  justify-content: space-between;
  align-items: center;

  > .detail {
    width: 95%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    & > .description {
      margin-left: 2px;
      width: 10%;
      overflow: hidden;
      color: grey;
      font-size: 11px;
    }
  }
}

$operateTipsML: 8px;
.modify-tips {
  color: #e91c1c;
  margin-left: $operateTipsML;
}

.create-tips {
  color: green;
  margin-left: $operateTipsML;
}
</style>

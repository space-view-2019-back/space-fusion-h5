<template>
  <Form ref="formRef" :model="form" label-width="100px" :rules="formRules">
    <FormItem label="卫星" v-if="showType !== 'detail'">
      <Select
        v-model="form.satelliteId"
        disabled
        placeholder="请选择卫星"
        class="w-full"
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

    <FormItem label="详情">
      <div class="w-full rounded border-gray-200 p-2">
        <div class="flex items-center justify-between pb-2">
          <span class="text-sm text-gray-600">指令块列表</span>
          <Button
            type="primary"
            link
            @click="addDataBlockRow"
            v-if="showType !== 'detail'"
          >
            + 添加指令块
          </Button>
        </div>

        <div
          v-if="
            !form.dataBlockInstructionCategoryTypeList ||
            form.dataBlockInstructionCategoryTypeList.length === 0
          "
          class="py-6 text-center text-gray-400"
        >
          暂无指令
        </div>

        <vxe-table
          v-else
          ref="xTable"
          :data="form.dataBlockInstructionCategoryTypeList"
          :edit-rules="validRules"
          border
          align="center"
          size="small"
          max-height="300"
          min-height="200"
          :scroll-y="{ enabled: true, gt: 0 }"
        >
          <vxe-column
            type="seq"
            title="序号"
            width="60"
            v-if="showType == 'detail'"
          />

          <vxe-column title="虚拟信道识别字" field="channelCode" width="150">
            <template #default="{ row }">
              <Select
                v-model="row.channelCode"
                placeholder="请选择类型"
                size="small"
                :teleported="true"
              >
                <SelectOption
                  v-for="item in channelOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </Select>
            </template>
          </vxe-column>
          <vxe-column title="时间基准" field="offsetTimeType" width="140">
            <template #default="{ row }">
              <Select
                v-model="row.offsetTimeType"
                placeholder="请选择基准"
                size="small"
                :teleported="true"
              >
                <SelectOption
                  v-for="item in timeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </Select>
            </template>
          </vxe-column>
          <vxe-column title="时间偏移量" field="offsetTime" width="120">
            <template #default="{ row }">
              <InputNumber
                v-model="row.offsetTime"
                size="small"
                :controls="false"
                style="width: 100%"
              />
            </template>
          </vxe-column>
          <vxe-column title="描述" field="description">
            <template #default="{ row }">
              <Input v-model="row.description" size="small" />
            </template>
          </vxe-column>
          <vxe-column title="数据域模板" field="typeId" width="150">
            <template #default="{ row }">
              <div
                class="cursor-pointer text-blue-500"
                @click="openTemplateSelector(row)"
              >
                <span v-if="row.typeId || row.name">
                  {{ row.name || row.dataBlockType?.name }}
                </span>
                <span v-else>选择模板</span>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="操作" width="80">
            <template #default="{ rowIndex }">
              <Button
                type="danger"
                link
                :disabled="
                  form.dataBlockInstructionCategoryTypeList.length <= 1
                "
                @click="removeDataContent(rowIndex)"
              >
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </FormItem>

    <FormItem>
      <div class="w-full text-right">
        <Button @click="$emit('cancel')">取消</Button>
        <Button type="primary" :loading="loading" @click="onSubmit">
          保存
        </Button>
      </div>
    </FormItem>
  </Form>

  <Dialog
    v-model:visible="selectorVisible"
    title="选择数据块数据域模板"
    append-to-body
  >
    <vxe-table
      :data="selectableContents"
      :height="400"
      :scroll-y="{ enabled: true, gt: 0 }"
      class="data-block-table"
      stripe
      show-overflow
      size="small"
      :row-config="{ isHover: true }"
    >
      <vxe-column field="name" title="名称" min-width="120" />
      <vxe-column field="description" title="描述" min-width="200" />
      <vxe-column title="操作" width="80" align="center" fixed="right">
        <template #default="{ row }">
          <Button
            :type="currentContentRow?.typeId === row.id ? 'success' : 'primary'"
            link
            :disabled="currentContentRow?.typeId === row.id"
            @click="selectContent(row)"
          >
            {{ currentContentRow?.typeId === row.id ? '已选择' : '选择' }}
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore, useUserStore } from '@common/store'

import { computed, ref, watch } from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  Select,
  SelectOption,
} from '@monorepo/ui'

import SatelliteModel from '@/api/sat-basic/SatelliteModel'
import instructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import { instructionTemplateApi, satelliteApi } from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: string
}>()

const emit = defineEmits(['success', 'cancel'])

const createDefaultRow = () => ({
  offsetTimeType: 1,
  offsetTime: 0,
  channelCode: '',
  description: '',
  typeId: '',
  name: '',
})

const form = ref<any>({
  satelliteId: '',
  name: '',
  description: '',
  dataBlockInstructionCategoryTypeList: [createDefaultRow()],
})

const xTable = ref()
const validRules = ref({
  channelCode: [{ required: true, message: '请选择虚拟信道识别字' }],
  description: [{ required: true, message: '请输入描述' }],
  typeId: [{ required: true, message: '请绑定数据域模板' }],
})

const formRules = ref({
  name: [{ required: true, message: '请输入名称' }],
})

const loading = ref(false)
const selectorVisible = ref(false)
const selectableContents = ref<any[]>([])
const app = useAppStore()
const channelOptions = ref<any[]>([])
const currentContentRow = ref<any>(null)

const timeOptions = [
  { value: 1, label: '任务开始时间' },
  { value: 2, label: '任务结束时间' },
]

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

const fetchChannels = async (satelliteId: string) => {
  if (!satelliteId) return
  try {
    const res: any =
      await satelliteApi.satelliteControllerGetInstructionVirtualChannel({
        satelliteId,
      })

    if (res.data?.info) {
      const info = res.data.info
      channelOptions.value = Object.keys(info).map((key) => ({
        label: key,
        value: info[key],
      }))
    } else {
      channelOptions.value = []
    }
  } catch (e) {
    console.error(e)
    channelOptions.value = []
  }
}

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
      if (
        !form.value.dataBlockInstructionCategoryTypeList ||
        form.value.dataBlockInstructionCategoryTypeList.length === 0
      )
        form.value.dataBlockInstructionCategoryTypeList = [createDefaultRow()]

      if (form.value.satelliteId) {
        fetchChannels(form.value.satelliteId)
      }
    }
  },
  { immediate: true, deep: true }
)

const removeDataContent = (index: number) => {
  if (form.value.dataBlockInstructionCategoryTypeList.length <= 1) return
  form.value.dataBlockInstructionCategoryTypeList.splice(index, 1)
}

const addDataBlockRow = () => {
  form.value.dataBlockInstructionCategoryTypeList.push(createDefaultRow())
}

const openTemplateSelector = async (row: any) => {
  currentContentRow.value = row
  try {
    const res: any =
      await instructionTemplateApi.instructionTemplateControllerGetDataBlockContentTemplateDetails(
        {
          satelliteId: form.value.satelliteId,
        }
      )

    if (res.data?.status) {
      selectableContents.value = res.data.info
    }
    selectorVisible.value = true
  } catch (e) {
    ElMessage.error('获取列表失败')
  }
}

const selectContent = (row: any) => {
  if (currentContentRow.value) {
    currentContentRow.value.typeId = row.id
    currentContentRow.value.name = row.name
  }
  selectorVisible.value = false
  currentContentRow.value = null
}

const userStore = useUserStore()

const formRef = ref<FormInstance>()
const onSubmit = async () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      const errMap = await xTable.value?.validate(true)
      if (errMap) return

      loading.value = true
      try {
        if (!form.value.type) form.value.type = 2
        const payload = {
          ...form.value,
          createUserId: form.value.createUserId || userStore.userInfo?.id,
          updateUserId: userStore.userInfo?.id,
        }
        // Assuming method exists
        // const res: any =
        //   await instructionTemplateModel.saveOrUpdateDataBlockTemplate(payload)

        const res: any =
          await instructionTemplateApi.instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate(
            {
              ...payload,
            }
          )
        if (res.data?.status) {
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
:deep(.vxe-table--body-wrapper) {
  overflow: visible !important;
}

.data-block-table {
  :deep(.vxe-table--body-wrapper) {
    overflow: auto !important;
  }
}
</style>

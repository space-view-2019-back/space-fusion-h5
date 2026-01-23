<template>
  <Form ref="formRef" :model="form" label-width="100px" :rules="rules">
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
      <Input v-model="form.name" />
    </FormItem>

    <FormItem label="类型" required prop="type">
      <Select v-model="form.type" placeholder="请选择类型" class="w-full">
        <SelectOption
          v-for="item in taskType"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </Select>
    </FormItem>

    <FormItem label="描述">
      <Input v-model="form.description" />
    </FormItem>

    <FormItem label="详情">
      <div class="w-full">
        <div class="mb-2 flex items-center justify-end gap-2">
          <Button type="primary" link @click="showBlockSelector(1)">
            + 新增指令块
          </Button>
          <Button type="primary" link @click="showBlockSelector(2)">
            + 新增数据块
          </Button>
        </div>
        <vxe-table
          :border="showType == 'detail' ? 'none' : 'inner'"
          show-overflow
          height="300"
          :data="form.blockCategoryList"
          :empty-text="'暂无指令/数据块'"
          :row-config="{ isHover: true, drag: true }"
        >
          <vxe-column
            field="type"
            title="类型"
            width="120"
            align="center"
            :drag-sort="showType !== 'detail'"
          >
            <template #default="{ row }">
              <span
                class="ml-[10px] rounded px-2 py-1 text-xs"
                :class="
                  row.type === 1
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-green-50 text-green-600'
                "
              >
                {{ row.type === 1 ? '指令块' : '数据块' }}
              </span>
            </template>
          </vxe-column>
          <vxe-column field="name" title="名称" min-width="150" />
          <vxe-column title="操作" width="100" align="center">
            <template #default="{ rowIndex }">
              <Button type="danger" link @click="removeBlock(rowIndex)">
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </FormItem>

    <FormItem>
      <div class="w-full text-right">
        <Button @click="$emit('cancel')" size="small">取消</Button>
        <Button
          type="primary"
          :loading="loading"
          @click="onSubmit"
          size="small"
        >
          保存
        </Button>
      </div>
    </FormItem>
  </Form>

  <!-- Block Selector Dialog (Placeholder) -->
  <Dialog
    v-model:visible="selectorVisible"
    :title="`选择${currentBlockType === 1 ? '指令' : '数据'}块模板`"
    append-to-body
  >
    <!-- Simple list to select -->
    <vxe-table
      :data="selectableBlocks"
      height="600"
      show-overflow
      :row-config="{ isHover: true, height: 40 }"
    >
      <vxe-column type="seq" title="序号" width="60" align="center" />
      <vxe-column field="name" title="名称" />
      <vxe-column field="description" title="描述" />
      <vxe-column title="操作" width="100" align="center">
        <template #default="{ row }">
          <Button type="primary" link @click="selectBlock(row)">选择</Button>
        </template>
      </vxe-column>
    </vxe-table>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore, useUserStore } from '@common/store'

import { computed, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  Select,
  SelectOption,
} from '@monorepo/ui'

import instructionTemplateModel from '@/api/sat-instruction/InstructionTemplateModel'
import { instructionTemplateApi } from '@/utils/generatedRequest'

const props = defineProps<{
  data: any
  showType: string
}>()

const app = useAppStore()
const emit = defineEmits(['success', 'cancel'])

const form = ref<any>({
  satelliteId: '',
  name: '',
  type: 1,
  description: '',
  blockCategoryList: [],
})

const rules = ref<any>({
  name: [{ required: true, message: '请输入名称' }],
  type: [{ required: true, message: '请选择类型' }],
})

const loading = ref(false)
const selectorVisible = ref(false)
const currentBlockType = ref(1)
const selectableBlocks = ref<any[]>([])

const taskType = [
  { value: 1, label: '数传任务模板' },
  { value: 2, label: '成像任务模板' },
  { value: 3, label: '其他任务模板' },
  { value: 4, label: '载荷任务模板' },
  { value: 5, label: '载荷工作模板' },
]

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
      if (!form.value.blockCategoryList) form.value.blockCategoryList = []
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

const removeBlock = (index: number) => {
  form.value.blockCategoryList.splice(index, 1)
}

const showBlockSelector = async (type: number) => {
  currentBlockType.value = type
  // Fetch blocks based on type
  // Mocking fetch for now or implementing if API known
  try {
    let res: any
    if (type === 1) {
      // res = await instructionTemplateModel.getInstructionBlockTemplateDetails(
      //   form.value.satelliteId
      // )

      const { data } =
        await instructionTemplateApi.instructionTemplateControllerGetInstructionBlockTemplateDetails(
          {
            satelliteId: form.value.satelliteId,
          }
        )

      res = data
    } else {
      // res = await instructionTemplateModel.getDataBlockTemplateDetails(
      //   form.value.satelliteId
      // )

      const { data } =
        await instructionTemplateApi.instructionTemplateControllerGetDataBlockTemplateDetails(
          {
            satelliteId: form.value.satelliteId,
          }
        )
      res = data
    }

    if (res && res.info) {
      selectableBlocks.value = res.info
    } else if (res && res.data.info) {
      // Fallback for old structure if applicable
      selectableBlocks.value = res.data.info
    }
    selectorVisible.value = true
  } catch (e) {
    ElMessage.error('获取列表失败')
  }
}

const selectBlock = (row: any) => {
  form.value.blockCategoryList.push({
    id: row.id,
    name: row.name,
    type: currentBlockType.value,
  })
  selectorVisible.value = false
}

const userStore = useUserStore()

const formRef = ref<any>(null)
const onSubmit = async () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        // Reformat blockCategoryList as needed by API (sort order etc.)
        const blocks = form.value.blockCategoryList.map(
          (v: any, index: number) => ({
            id: v.id,
            sort: index + 1,
          })
        )

        if (!blocks.length) {
          ElMessage.warning('请至少选择一个指令块/数据块')
          return
        }

        const payload = {
          ...form.value,
          blockCategoryList: blocks,
          createUserId: form.value.createUserId || userStore.userInfo?.id,
          updateUserId: userStore.userInfo?.id,
        }

        // Fix: userStore structure might differ.
        // Old code: store.state.user.id

        const res: any =
          await instructionTemplateModel.saveOrUpdateInstructionTemplate(
            payload
          )
        if (res.status || res.data?.status) {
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

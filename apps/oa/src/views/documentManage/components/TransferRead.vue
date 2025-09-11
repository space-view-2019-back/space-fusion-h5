<template>
  <div>
    <h1 class="mb-[10px] flex text-[24px] font-bold">传阅申请</h1>
    <Form
      ref="transferReadRef"
      :model="form"
      :rules="rules"
      label-width="auto"
      label-position="left"
    >
      <FormItem label="发文传阅" show-type="dialog" prop="releaseId">
        <SelectV2
          placeholder="请选择文章"
          v-model="form.releaseId"
          :options="tableData"
          clearable
          :filterable="true"
          class="read-select"
          @change="handleChange"
        />
      </FormItem>
      <FormItem label="文件传阅" show-type="dialog" class="upload-file">
        <!-- <UploadList /> -->
        <div class="read-file-list h-[200px] overflow-y-auto">
          <div
            v-for="item in fileList"
            :key="item"
            class="mb-[10px] w-full cursor-pointer px-[10px] leading-[20px] hover:text-[#009aff]"
            @click="handlePreview(item)"
          >
            <el-alert :title="getFileName(item)" type="info" :closable="false">
              <template #title>
                <div class="flex items-center">
                  <div class="mr-[5px]">
                    <svg-icon :icon-class="getIcon(item)" size="16px" />
                  </div>
                  <div class="select-none">{{ getFileName(item) }}</div>
                </div>
              </template>
            </el-alert>
          </div>
        </div>
      </FormItem>

      <div v-for="(item, index) in templateList" :key="item.id">
        <FormItem
          :label="item.nodeName"
          :prop="item.required ? `templateList[${index}].leader` : ''"
          show-type="dialog"
          :rules="
            item.required
              ? [
                  {
                    required: true,
                    message: '请选择',
                    validator: getValidator(item),
                  },
                ]
              : []
          "
          v-if="
            item.nodeType == NodeType.APPROVER_SINGLE ||
            item.nodeType == NodeType.APPROVER_MULTIPLE
          "
        >
          <Cascader
            v-model="item.leader"
            filterable
            class="w-full"
            :clearable="true"
            :options="DMStore.userSelect"
            :multiple="true"
            :showAllLevels="false"
            :collapseTags="true"
            size="large"
            :max-collapse-tags="3"
            :props="{
              multiple: item.nodeType == NodeType.APPROVER_MULTIPLE,
            }"
            @change="handleChangeCascader($event, item)"
          />
        </FormItem>
      </div>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { debounce } from 'lodash-es'

import { onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Cascader, Form, FormItem, SelectV2 } from '@monorepo/ui'

import {
  docListApi,
  getTransferReadListApi,
} from '@oa/api/space-cloud-office-platform/documentManage'
import type { GetTemplateConfigRES } from '@oa/api/space-cloud-office-platform/types/documentManageModel'
import type { DocListRES } from '@oa/api/space-cloud-office-platform/types/documentManageModel'
import { useAppStore } from '@oa/store'
import { useDocumentManageStoreHook } from '@oa/store/modules/documentManage'

import { NodeType } from '../enum'

const props = defineProps<{
  templateList: GetTemplateConfigRES[]
  transferDoc?: any
}>()
const emit = defineEmits(['changeFormData'])

const app = useAppStore()
const DMStore = useDocumentManageStoreHook()

const form = ref({
  releaseId: '',
})

const rules = ref({
  releaseId: [{ required: true, message: '请选择文章', trigger: 'change' }],
})

watch(
  [() => form.value],
  () => {
    emit('changeFormData', form.value)
  },
  {
    deep: true,
  }
)

const tableData = ref<DocListRES[]>([])
const getList = debounce(async () => {
  try {
    const res = await docListApi()
    if (res.status) {
      tableData.value = res.info.map((item) => ({
        ...item,
        label: item.title,
        value: item.id,
        files: item.files ? JSON.parse(item.files) : [],
      }))
      console.log(tableData.value, 'tableData')
      if (props.transferDoc) {
        form.value.releaseId = props.transferDoc.refId
        handleChange(props.transferDoc.refId)
      }
    }
  } catch (error) {
    console.log(error)
  }
}, 300)

const fileList = ref<string[]>([])
const handleChange = async (value: string | number) => {
  const res = tableData.value.find((item) => item.id == value)
  // @ts-ignore
  fileList.value = res?.files || []
}

// 在 script 部分
const getValidator = (item: GetTemplateConfigRES) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (Array.isArray(item.leader) && item.leader?.length) {
      callback()
    } else {
      callback(new Error('请选择'))
    }
  }
}

// 预览
const handlePreview = (item: any) => {
  // emit('preview', item)
}

const getFileName = (file: string) => {
  return file.split('/').pop()
}

const getIcon = (file: string) => {
  if (file.includes('.pdf')) {
    return 'pdf'
  }

  if (file.includes('.docx') || file.includes('.doc')) {
    return 'docx'
  }

  if (file.includes('.xlsx') || file.includes('.xls')) {
    return 'excel'
  }
}
function findUser(data: any, path: any) {
  let currentLevel = data
  let targetNode = null
  for (const value of path) {
    targetNode = currentLevel.find((node: any) => node.value === value)
    if (!targetNode) {
      return null
    }
    if (targetNode.children) {
      currentLevel = targetNode.children
    } else {
      // 检查是否还有后续路径需要处理
      if (value !== path[path.length - 1]) {
        return null
      }
    }
  }
  return targetNode ? targetNode : null
}
const handleChangeCascader = (val: any, item: any) => {
  if (item.nodeType == NodeType.APPROVER_SINGLE) {
    if (val.length) {
      const user = findUser(DMStore.userSelect, val)
      item.handleInfos = [user]
    } else {
      item.handleInfos = []
    }
  }
  if (item.nodeType == NodeType.APPROVER_MULTIPLE) {
    if (val.length && Array.isArray(val[0])) {
      item.handleInfos = val.map((item: any) =>
        findUser(DMStore.userSelect, item)
      )
    } else {
      item.handleInfos = []
    }
  }
}
onMounted(() => {
  getList()
})

const transferReadRef = ref<any>()
const handleSubmit = async () => {
  if (!transferReadRef.value) return
  let valid = false
  await transferReadRef.value.validate((_valid: any, fields: any) => {
    if (_valid) {
      valid = true
    }
  })
  return valid
}

// 导出
defineExpose({
  handleSubmit,
})
</script>

<style lang="scss" scoped>
.read-select {
  height: 40px;

  :deep(.el-select__wrapper) {
    height: 40px;
  }
}

.read-file-list {
  width: 100%;
  padding: 10px;
  margin-bottom: 20px;
  border: 1px solid var(--border-dark);
}
</style>

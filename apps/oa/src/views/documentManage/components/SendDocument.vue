<template>
  <div>
    <h1 class="mb-[10px] flex text-[24px] font-bold">发文申请</h1>
    <Form
      :model="form"
      :rules="rules"
      label-width="auto"
      label-position="left"
      ref="sendDocumentRef"
    >
      <FormItem label="发文标题" prop="title" show-type="dialog">
        <Input v-model="form.title" placeholder="请输入" />
      </FormItem>
      <FormItem label="附件份数" show-type="dialog">
        <Input
          :value="form.fileList.length"
          disabled
          v-if="form.fileList.length"
        />
        <Input value="" disabled v-else />
      </FormItem>
      <FormItem
        label="附 件"
        prop="fileList"
        show-type="dialog"
        class="upload-file"
        id="upload-file"
      >
        <UploadList
          v-model:file-list="form.fileList"
          tip="请上传docx/excel/pdf文件"
        />
      </FormItem>
      <FormItem label="紧急程度" prop="urgency" show-type="dialog">
        <RadioGroup v-model="form.urgency" class="flex w-full justify-end">
          <Radio
            v-for="key in Object.keys(UrgencyMap)"
            :key="key"
            :label="UrgencyMap[key]"
            :disabled="false"
            :border="true"
            :value="key"
          >
            {{ UrgencyMap[key] }}
          </Radio>
        </RadioGroup>
      </FormItem>
      <FormItem label="主 送" prop="mainRecipient" show-type="dialog">
        <Input v-model="form.mainRecipient" placeholder="请输入" />
      </FormItem>
      <FormItem label="抄 送" prop="ccRecipient" show-type="dialog">
        <Input v-model="form.ccRecipient" placeholder="请输入" />
      </FormItem>
      <FormItem label="发文编号" prop="officialNo" show-type="dialog">
        <Input v-model="form.officialNo" class="w-full" placeholder="请输入" />
      </FormItem>
      <FormItem label="打印份数" prop="printCount" show-type="dialog">
        <InputNumber v-model="form.printCount" class="!w-full" />
      </FormItem>
      <!-- <FormItem label="发文部门" prop="department" show-type="dialog">
        <Input v-model="form.department" />
      </FormItem> -->

      <template v-for="(item, index) in templateList" :key="item.id">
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
            @change="handleChange($event, item)"
          />
        </FormItem>
      </template>
    </Form>
  </div>
</template>

<script lang="ts" setup>
import { uploadFileApi } from '@common/api/sat-basic/file'

import { ref, watch } from 'vue'

import {
  Cascader,
  Form,
  FormItem,
  Input,
  InputNumber,
  Radio,
  RadioGroup,
  UploadList,
} from '@monorepo/ui'

import type { GetTemplateConfigRES } from '@oa/api/space-cloud-office-platform/types/documentManageModel'
import { useAppStore } from '@oa/store'
import { useDocumentManageStoreHook } from '@oa/store/modules/documentManage'
import Bus from '@oa/utils/eventbus'

import { UrgencyMap } from '../enum'
import { NodeType } from '../enum'

const props = defineProps<{
  templateList: GetTemplateConfigRES[]
}>()

const emit = defineEmits(['changeFormData'])

const app = useAppStore()
const DMStore = useDocumentManageStoreHook()

const form = ref({
  title: '',
  urgency: '0',
  mainRecipient: '',
  ccRecipient: '',
  officialNo: '',
  printCount: 1,
  department: '',
  fileList: [],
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

const rules = ref({
  title: [{ required: true, message: '请输入发文标题' }],
  fileList: [{ required: true, message: '请输入附件', trigger: 'change' }],
  urgency: [{ required: true, message: '请选择紧急程度' }],
  mainRecipient: [{ required: true, message: '请输入主送' }],
  ccRecipient: [{ required: true, message: '请输入抄送' }],
  officialNo: [{ required: true, message: '请输入发文编号' }],
  printCount: [{ required: true, message: '请输入打印份数' }],
  department: [{ required: true, message: '请输入发文部门' }],
})

Bus.$on('submitSuccess', () => {
  form.value = {
    title: '',
    urgency: '0',
    mainRecipient: '',
    ccRecipient: '',
    officialNo: '',
    printCount: 1,
    department: '',
    fileList: [],
  }
})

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
const handleChange = (val: any, item: any) => {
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

const sendDocumentRef = ref<any>()

const handleSubmit = async () => {
  if (!sendDocumentRef.value) return
  let valid = false
  await sendDocumentRef.value.validate((_valid: any, fields: any) => {
    console.log(valid, 'valid1')

    if (_valid) {
      valid = true
    } else {
      const uploadFile = document.querySelector('#upload-file .el-upload')
      // 判断是否未上传附件
      if (!form.value.fileList.length) {
        if (uploadFile) {
          // @ts-ignore
          uploadFile.style.border = '1px solid #f56c6c'
        }
      } else {
        if (uploadFile) {
          // @ts-ignore
          uploadFile.style.border = 'none'
        }
      }
    }
  })
  console.log(valid, 'valid2')
  return valid
}
// 导出
defineExpose({
  handleSubmit,
})
</script>

<style lang="scss" scoped>
.dialog-form-item {
  // height: 80px;

  :deep(label) {
    // justify-content: center;
  }
}

.upload-file {
  &.is-required {
    :deep(.el-form-item__label) {
      display: flex;
      align-items: center;

      &::before {
        display: none;
      }

      &::after {
        display: inline-block;
        margin-left: 10px;
        font-size: 20px;
        line-height: 10px;
        color: #fa5279;
        content: '*';
        transform: translateY(5px);
      }
    }
  }
}

.el-form {
  position: relative;
  // border: 1px solid #ff0000;

  // :deep(.el-form-item) {
  //   // border-bottom: 1px solid #ff0000;
  //   margin-bottom: 0;
  // }

  &::before {
    position: absolute;
    top: 0;
    left: 180px;
    width: 1px;
    height: 100%;
    content: '';
    // background-color: #ff0000;
  }
}
</style>

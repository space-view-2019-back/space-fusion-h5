<template>
  <Dialog
    :title="title"
    :visible="visible"
    width="70%"
    :before-close="handleClose"
    @update:visible="(val) => emit('update:visible', val)"
    class="ding-robot-dialog"
  >
    <Form
      ref="formRef"
      :model="formData"
      :rules="rules"
      :label-width="120"
      label-position="left"
      v-auto-animate
      require-asterisk-position="left"
      :autoItemWidth="true"
      :scrollToError="true"
      :scroll-into-view-options="{
        block: 'center',
        behavior: 'smooth',
      }"
      class="dialog-body"
    >
      <div
        class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        基本信息
      </div>
      <div class="flex flex-wrap justify-between pl-[8px]">
        <div :class="fromClass">
          <CustomFormItem
            label="机器人名称"
            prop="name"
            v-model="formData.name"
            form-type="input"
            showType="dialog"
            required
            placeholder="请输入机器人名称（2-30字符）"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="Webhook地址"
            prop="webhook"
            v-model="formData.webhook"
            form-type="input"
            showType="dialog"
            required
            placeholder="请输入Webhook地址"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="签名密钥"
            prop="signKey"
            v-model="formData.signKey"
            form-type="input"
            showType="dialog"
            required
            placeholder="请输入签名密钥"
            label-position="top"
            :input-full-width="true"
          />
        </div>
      </div>

      <div>
        <div
          class="mt-[38px] mb-[16px] flex items-center justify-between border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
        >
          <div class="flex items-center">
            <span
              class="mr-[8px] inline-block h-[8px] w-[8px] rounded-full bg-(--primary-color)"
            ></span>
            <div>卫星消息配置 ({{ formData.configList?.length || 0 }})</div>
          </div>
          <Button @click="addItem" size="small">新增配置</Button>
        </div>
        <vxe-table
          class="ding-config-vxe-table"
          border
          show-overflow
          size="small"
          :data="formData.configList"
          :row-config="{ isHover: true }"
        >
          <vxe-column type="seq" width="60" title="序号" />

          <vxe-column field="satelliteId" title="卫星" min-width="180">
            <template #default="{ row, rowIndex }">
              <CustomFormItem
                :prop="`configList.${rowIndex}.satelliteId`"
                :rules="rules.satelliteId"
                v-model="row.satelliteId"
                form-type="cascader"
                :options="satelliteOptions"
                :input-full-width="true"
                showType="dialog"
                :label-width="0"
                filterable
                required
              />
            </template>
          </vxe-column>

          <vxe-column field="msgTypes" title="消息类型" min-width="300">
            <template #default="{ row, rowIndex }">
              <CustomFormItem
                :prop="`configList.${rowIndex}.msgTypes`"
                :rules="rules.msgTypes"
                v-model="row.msgTypes"
                form-type="select"
                :options="msgTypeOptions"
                :input-full-width="true"
                showType="dialog"
                :label-width="0"
                multiple
                required
              />
            </template>
          </vxe-column>

          <vxe-column title="操作" width="100" fixed="right">
            <template #default="{ rowIndex }">
              <Button
                link
                type="danger"
                size="small"
                @click="deleteItem(rowIndex)"
              >
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </Form>

    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose" size="small">取 消</Button>
        <Button type="primary" @click="handleSave" size="small">确 定</Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, ref, watch } from 'vue'

import { Button, CustomFormItem, Dialog, Form } from '@monorepo/ui'

import type { SaveDingBootDTO } from '@/api/generated/sat-information'

const appStore = useAppStore()

const props = defineProps<{
  visible: boolean
  title: string
  msgTypeList: any[]
  initData?: SaveDingBootDTO | null
}>()

const emit = defineEmits(['update:visible', 'save'])

const formRef = ref()
const formData = ref<SaveDingBootDTO>({
  id: undefined,
  name: '',
  webhook: '',
  signKey: '',
  configList: [],
})

const satelliteOptions = computed(() => appStore.satelliteGroupCascader)

const msgTypeOptions = computed(() => {
  return props.msgTypeList || []
})

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }
  return 'w-[calc(50%-12px)] mb-[24px]'
})

const checkRequired = (rule: any, value: any, callback: any) => {
  if (!value || (typeof value === 'string' && value.trim().length === 0)) {
    callback(new Error('不能为空'))
  } else {
    callback()
  }
}

const checkName = (rule: any, value: any, callback: any) => {
  if (!value || value.trim().length === 0) {
    callback(new Error('不能为空'))
  } else if (value.trim().length < 2 || value.trim().length > 30) {
    callback(new Error('机器人名称长度必须在2-30字符之间'))
  } else {
    callback()
  }
}

const checkMsgTypes = (rule: any, value: any, callback: any) => {
  if (!value || !Array.isArray(value) || value.length === 0) {
    callback(new Error('至少选择一个消息类型'))
  } else {
    callback()
  }
}

const rules = {
  name: [{ required: true, validator: checkName, trigger: 'blur' }],
  webhook: [{ required: true, validator: checkRequired, trigger: 'blur' }],
  signKey: [{ required: true, validator: checkRequired, trigger: 'blur' }],
  satelliteId: [
    { required: true, validator: checkRequired, trigger: ['blur', 'change'] },
  ],
  msgTypes: [
    {
      required: true,
      validator: checkMsgTypes,
      trigger: ['blur', 'change'],
    },
  ],
}

const addItem = () => {
  if (!formData.value.configList) formData.value.configList = []
  formData.value.configList.push({
    satelliteId: '',
    msgTypes: [],
  })
}

const deleteItem = (index: number) => {
  if (!formData.value.configList || formData.value.configList.length <= 1)
    return
  formData.value.configList?.splice(index, 1)
}

const initEdit = () => {
  // 编辑模式
  formData.value = {
    id: props.initData!.id,
    name: props.initData!.name || '',
    webhook: props.initData!.webhook || '',
    signKey: props.initData!.signKey || '',
    configList: props.initData!.configList || [],
  }
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      if (props.initData) {
        initEdit()
      } else {
        // 新增模式
        formData.value = {
          id: undefined,
          name: '',
          webhook: '',
          signKey: '',
          configList: [
            {
              satelliteId: '',
              msgTypes: [],
            },
          ],
        }
        // 清除验证
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    }
  }
)

const handleClose = () => {
  emit('update:visible', false)
}

const handleSave = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      const _formData = cloneDeep(formData.value)
      _formData.configList?.forEach((item: any) => {
        if (Array.isArray(item.satelliteId) && item.satelliteId.length > 0) {
          item.satelliteId = item.satelliteId[item.satelliteId.length - 1]
        }
      })
      emit('save', _formData)
    }
  })
}
</script>

<style scoped lang="scss">
.ding-robot-dialog {
  overflow: hidden !important;
  :deep(.el-dialog__body) {
    height: calc(70vh - 130px);
  }
}
.dialog-body {
  height: 100%;
  width: 100%;
  padding-bottom: 30px;
  padding-left: 20px;
  overflow-y: auto;
  overflow-x: hidden;

  scrollbar-width: thin;
  scrollbar-color: var(--fill-darker) var(--fill-light);

  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(
      135deg,
      var(--fill-darker) 0%,
      var(--border-dark) 100%
    ) !important;
    border-radius: 4px;
    transition: background 0.3s ease;

    &:hover {
      background: linear-gradient(
        135deg,
        var(--text-regular) 0%,
        var(--fill-darker) 100%
      ) !important;
    }
  }

  :deep(.dialog-form-item) {
    padding-top: 0 !important;
  }
}
</style>

<template>
  <Dialog
    :title="title"
    :visible="visible"
    width="70%"
    :before-close="handleClose"
    @update:visible="(val) => emit('update:visible', val)"
    class="tcp-dialog"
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
            label="供应商"
            prop="providerId"
            v-model="formData.providerId"
            form-type="select"
            :options="providerOptions"
            :input-full-width="true"
            showType="dialog"
            required
            placeholder="请选择供应商"
            label-position="top"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="主机"
            prop="host"
            v-model="formData.host"
            form-type="input"
            showType="dialog"
            required
            placeholder="请输入主机或IP地址"
            label-position="top"
            :input-full-width="true"
            :disabled="formData.server === true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="端口"
            prop="port"
            v-model="formData.port"
            form-type="input"
            showType="dialog"
            required
            placeholder="请输入端口号"
            label-position="top"
            :input-full-width="true"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="使用类型"
            prop="type"
            v-model="formData.type"
            form-type="select"
            :options="typeOptions"
            :input-full-width="true"
            showType="dialog"
            required
            placeholder="请选择使用类型"
            label-position="top"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="TCP类型"
            prop="server"
            v-model="formData.server"
            form-type="select"
            :options="serverOptions"
            :input-full-width="true"
            showType="dialog"
            placeholder="请选择TCP类型"
            label-position="top"
          />
        </div>

        <div :class="fromClass">
          <CustomFormItem
            label="协议类型"
            prop="dataType"
            v-model="formData.dataType"
            form-type="select"
            :options="dataTypeOptions"
            :input-full-width="true"
            showType="dialog"
            required
            placeholder="请选择协议类型"
            label-position="top"
          />
        </div>

        <!-- 直连协议配置 -->
        <template v-if="formData.dataType == ProviderTcpDTODataTypeEnum.SOURCE">
          <div :class="fromClass">
            <CustomFormItem
              label="引导头"
              prop="guide"
              v-model="formData.guide"
              form-type="input"
              :input-full-width="true"
              showType="dialog"
              required
              placeholder="请输入引导头（如：1ACFFC1D）"
              label-position="top"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              label="遥测帧长度(字节)"
              prop="telemLength"
              v-model="formData.telemLength"
              form-type="input"
              :input-full-width="true"
              showType="dialog"
              required
              placeholder="请输入遥测帧长度"
              label-position="top"
            />
          </div>
        </template>

        <!-- 运营商协议-加密配置 -->
        <template
          v-if="formData.dataType == ProviderTcpDTODataTypeEnum.STATION_SECRECY"
        >
          <div :class="fromClass">
            <CustomFormItem
              label="密钥（XorForHex）"
              prop="secretKey"
              v-model="formData.secretKey"
              form-type="input"
              :input-full-width="true"
              showType="dialog"
              required
              placeholder="请输入16进制密钥"
              label-position="top"
            />
          </div>
        </template>
      </div>

      <div>
        <div
          class="mt-[38px] mb-[16px] flex items-center justify-between border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
        >
          <div class="flex items-center">
            <span
              class="mr-[8px] inline-block h-[8px] w-[8px] rounded-full bg-(--primary-color)"
            ></span>
            <div>关联卫星 ({{ formData.tcpConfigs.length }})</div>
          </div>
          <Button @click="addItem" size="small">新增卫星</Button>
        </div>
        <vxe-table
          class="tcp-config-vxe-table"
          border
          show-overflow
          size="small"
          :data="formData.tcpConfigs"
          :row-config="{ isHover: true }"
        >
          <vxe-column type="seq" width="60" title="序号" />

          <vxe-column field="satelliteId" title="卫星" min-width="180">
            <template #default="{ row, rowIndex }">
              <CustomFormItem
                :prop="`tcpConfigs.${rowIndex}.satelliteId`"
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

          <vxe-column
            field="satelliteCode"
            title="卫星标识(16进制)"
            min-width="200"
          >
            <template #default="{ row, rowIndex }">
              <CustomFormItem
                :prop="`tcpConfigs.${rowIndex}.satelliteCode`"
                :rules="rules.satelliteCode"
                :model-value="row.satelliteCode"
                form-type="input"
                :input-full-width="true"
                showType="dialog"
                required
                placeholder="请输入卫星标识(4-6位16进制)"
                @update:model-value="
                  (val: string) =>
                    (row.satelliteCode = val?.toUpperCase() || '')
                "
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

import {
  type ProviderTcpDTO,
  ProviderTcpDTODataTypeEnum,
  ProviderTcpDTOTypeEnum,
  type TcpConfigDTO,
} from '@/api/generated/sat-information'

const appStore = useAppStore()

const props = defineProps<{
  visible: boolean
  title: string
  providerList: any[]
  initData?: ProviderTcpDTO | null
}>()

const emit = defineEmits(['update:visible', 'save'])

const formRef = ref()
const formData = ref<
  ProviderTcpDTO & {
    guide?: string
    telemLength?: number
    secretKey?: string
  }
>({
  providerId: '',
  host: '',
  port: 0,
  // @ts-ignore
  type: '',
  server: false,
  // @ts-ignore
  dataType: '',
  dataHandle: '',
  tcpConfigs: [],
  // 直连配置
  guide: '',
  telemLength: undefined,
  // 运营商协议-加密配置
  secretKey: '',
})

const providerOptions = computed(() => {
  return (
    props.providerList?.map((item) => ({
      label: item.name,
      value: item.id,
    })) || []
  )
})

const satelliteOptions = computed(() => appStore.satelliteGroupCascader)

const typeOptions = [
  {
    label: '遥测帧接收',
    value: Number(ProviderTcpDTOTypeEnum.RECEIVE_TELEMETRY),
  },
  { label: '指令发送', value: Number(ProviderTcpDTOTypeEnum.SEND_INSTRUCTION) },
  {
    label: '实时数传接收',
    value: Number(ProviderTcpDTOTypeEnum.RECEIVE_DATA_TRANS),
  },
  { label: 'WebSocket', value: Number(ProviderTcpDTOTypeEnum.WEBSOCKET) },
  { label: '其他', value: Number(ProviderTcpDTOTypeEnum.TEST_DATA) },
]

const serverOptions = [
  { label: '服务端', value: true },
  { label: '客户端', value: false },
]

const dataTypeOptions = [
  { label: '直连', value: Number(ProviderTcpDTODataTypeEnum.SOURCE) },
  { label: '运营商协议', value: Number(ProviderTcpDTODataTypeEnum.STATION) },
  {
    label: '运营商协议(加密)',
    value: Number(ProviderTcpDTODataTypeEnum.STATION_SECRECY),
  },
]

// 当 TCP 类型为服务端时，强制主机为 127.0.0.1
watch(
  () => formData.value.server,
  (val) => {
    if (val === true) {
      formData.value.host = '127.0.0.1'
    }
  }
)

// 当协议类型改变时，清空相关配置字段
watch(
  () => formData.value.dataType,
  () => {
    formData.value.guide = '1ACFFC1D'
    formData.value.telemLength = undefined
    formData.value.secretKey = ''
    // 清除相关字段的验证错误
    nextTick(() => {
      formRef.value?.clearValidate(['guide', 'telemLength', 'secretKey'])
    })
  }
)

watch(
  () => props.visible,
  (val) => {
    if (val) {
      if (props.initData) {
        // 编辑模式
        formData.value = {
          id: props.initData.id,
          providerId: props.initData.providerId || '',
          host: props.initData.host || '',
          port: props.initData.port || 0,
          type: props.initData.type || '',
          server: props.initData.server ?? false,
          dataType: props.initData.dataType || '',
          dataHandle: props.initData.dataHandle || '',
          tcpConfigs:
            props.initData.tcpConfigs?.map((config) => ({
              satelliteId: config.satelliteId || '',
              satelliteCode: config.satelliteCode || '',
            })) || [],
          guide: '',
          telemLength: undefined,
          secretKey: '',
        }

        // 拆解 dataHandle
        if (props.initData.dataHandle) {
          const [preDataHandle, postDataHandle] =
            props.initData.dataHandle.split('_')

          // 直连协议：guide_telemLength
          if (props.initData.dataType == ProviderTcpDTODataTypeEnum.SOURCE) {
            formData.value.guide = preDataHandle
            formData.value.telemLength = Number(postDataHandle)
          }
          // 运营商协议-加密：XorForHex_secretKey
          else if (
            props.initData.dataType ==
            ProviderTcpDTODataTypeEnum.STATION_SECRECY
          ) {
            formData.value.secretKey = postDataHandle
          }
        }

        if (
          !formData.value.tcpConfigs ||
          formData.value.tcpConfigs.length === 0
        ) {
          formData.value.tcpConfigs = [
            {
              satelliteId: '',
              satelliteCode: '',
            },
          ]
        }
      } else {
        // 新增模式
        formData.value = {
          providerId: '',
          host: '',
          port: 0,
          // @ts-ignore
          type: '',
          server: false,
          // @ts-ignore
          dataType: '',
          dataHandle: '',
          tcpConfigs: [
            {
              satelliteId: '',
              satelliteCode: '',
            },
          ],
          guide: '1ACFFC1D',
          telemLength: undefined,
          secretKey: '',
        }
        // 清除验证
        setTimeout(() => {
          nextTick(() => {
            formRef.value?.clearValidate()
          })
        }, 100)
      }
    }
  }
)

const checkRequired = (rule: any, value: any, callback: any) => {
  if (!value || (typeof value === 'string' && value.trim().length === 0)) {
    callback(new Error('不能为空'))
  } else {
    callback()
  }
}

const checkPort = (rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('不能为空'))
  } else if (isNaN(value) || value < 1 || value > 65535) {
    callback(new Error('端口号必须在 1-65535 之间'))
  } else {
    callback()
  }
}

const checkSatelliteCode = (rule: any, value: any, callback: any) => {
  if (!value || value.trim().length === 0) {
    callback(new Error('不能为空'))
  } else if (!/^[0-9A-Fa-f]{4,6}$/.test(value)) {
    callback(new Error('卫星标识必须是4-6位16进制字符'))
  } else {
    callback()
  }
}

const checkTelemLength = (rule: any, value: any, callback: any) => {
  if (!value && value !== 0) {
    callback(new Error('不能为空'))
  } else if (isNaN(value) || value <= 0) {
    callback(new Error('遥测帧长度必须为正整数'))
  } else {
    callback()
  }
}

const checkHex = (rule: any, value: any, callback: any) => {
  if (!value || value.trim().length === 0) {
    callback(new Error('不能为空'))
  } else if (!/^[0-9A-Fa-f]+$/.test(value)) {
    callback(new Error('密钥必须为16进制'))
  } else {
    callback()
  }
}

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }
  return 'w-[calc(50%-12px)] mb-[24px]'
})

const rules = {
  providerId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  host: [{ required: true, message: '请输入主机', trigger: 'blur' }],
  port: [{ required: true, validator: checkPort, trigger: 'blur' }],
  type: [{ required: true, message: '请选择使用类型', trigger: 'change' }],
  dataType: [{ required: true, message: '请选择协议类型', trigger: 'change' }],
  guide: [{ required: true, message: '请输入引导头', trigger: 'blur' }],
  telemLength: [
    { required: true, validator: checkTelemLength, trigger: 'blur' },
  ],
  secretKey: [{ required: true, validator: checkHex, trigger: 'blur' }],
  satelliteId: [
    { required: true, validator: checkRequired, trigger: ['blur', 'change'] },
  ],
  satelliteCode: [
    {
      required: true,
      validator: checkSatelliteCode,
      trigger: ['blur', 'change'],
    },
  ],
}

const addItem = () => {
  if (!formData.value.tcpConfigs) formData.value.tcpConfigs = []
  formData.value.tcpConfigs.push({
    satelliteId: '',
    satelliteCode: '',
  })
}

const deleteItem = (index: number) => {
  if (formData.value.tcpConfigs.length <= 1) return
  formData.value.tcpConfigs.splice(index, 1)
}

const handleClose = () => {
  emit('update:visible', false)
}

const handleSave = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      // 根据协议类型组装 dataHandle
      const submitData = cloneDeep(formData.value)
      submitData.tcpConfigs.forEach((item) => {
        if (Array.isArray(item.satelliteId) && item.satelliteId.length > 0) {
          item.satelliteId = item.satelliteId[item.satelliteId.length - 1]
        }
      })

      // 直连协议：guide_telemLength
      if (formData.value.dataType == ProviderTcpDTODataTypeEnum.SOURCE) {
        submitData.dataHandle = `${formData.value.guide}_${formData.value.telemLength}`
      }
      // 运营商协议-加密：XorForHex_secretKey
      else if (
        formData.value.dataType == ProviderTcpDTODataTypeEnum.STATION_SECRECY
      ) {
        submitData.dataHandle = `XorForHex_${formData.value.secretKey}`
      }
      // 运营商协议：无配置
      else {
        submitData.dataHandle = ''
      }

      // 删除临时字段
      delete submitData.guide
      delete submitData.telemLength
      delete submitData.secretKey

      emit('save', submitData)
    }
  })
}
</script>

<style scoped lang="scss">
.tcp-dialog {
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

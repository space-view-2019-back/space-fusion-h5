<template>
  <Dialog
    :title="title"
    :visible="visible"
    :fullscreen="true"
    :before-close="handleClose"
    @update:visible="(val) => emit('update:visible', val)"
    class="station-dialog"
  >
    <div class="dialog-content h-full w-full overflow-y-auto">
      <div
        class="mx-auto h-full"
        :style="{
          width: dialogWidth,
        }"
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
                label="地面站名称"
                prop="name"
                v-model="formData.name"
                placeholder="请输入地面站名称"
                form-type="input"
                showType="dialog"
                required
                label-position="top"
                :input-full-width="true"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="标识"
                prop="bitMark"
                v-model="formData.bitMark"
                form-type="input"
                showType="dialog"
                placeholder="请输入16进制，长度8位的标识"
                label-position="top"
                :input-full-width="true"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="经度"
                prop="longitude"
                v-model="formData.longitude"
                form-type="input"
                showType="dialog"
                placeholder="请输入经度"
                required
                label-position="top"
                :input-full-width="true"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="纬度"
                prop="latitude"
                v-model="formData.latitude"
                form-type="input"
                placeholder="请输入纬度"
                :input-full-width="true"
                showType="dialog"
                required
                label-position="top"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="运营商"
                prop="providerId"
                v-model="formData.providerId"
                form-type="select"
                :options="providerOptions"
                :input-full-width="true"
                showType="dialog"
                required
                placeholder="请选择运营商"
                label-position="top"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="负责人"
                prop="manager"
                v-model="formData.manager"
                form-type="input"
                :input-full-width="true"
                showType="dialog"
                required
                label-position="top"
                placeholder="请选择负责人"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="地面站描述"
                prop="description"
                v-model="formData.description"
                form-type="input"
                :input-full-width="true"
                label-position="top"
                showType="dialog"
                placeholder="输入地面站描述"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="负责人联系方式"
                prop="managerMobile"
                v-model="formData.managerMobile"
                form-type="input"
                :input-full-width="true"
                label-position="top"
                showType="dialog"
                required
                placeholder="请输入负责人联系方式"
              />
            </div>

            <div :class="fromClass">
              <CustomFormItem
                label="高程(m)"
                prop="altitude"
                v-model="formData.altitude"
                form-type="input"
                :input-full-width="true"
                label-position="top"
                showType="dialog"
                required
                placeholder="请输入高程"
              />
            </div>
            <div :class="fromClass">
              <CustomFormItem
                label="天线口径(m)"
                label-position="top"
                prop="antennaAperture"
                v-model="formData.antennaAperture"
                form-type="input"
                :input-full-width="true"
                showType="dialog"
                required
                placeholder="请输入天线口径"
              />
            </div>
            <div :class="fromClass">
              <CustomFormItem
                label="是否为QV站"
                prop="aos"
                v-model="formData.aos"
                form-type="switch"
                :input-full-width="true"
                label-position="left"
                showType="dialog"
                inline-prompt
                active-text="是"
                inactive-text="否"
                class="aos-switch-item"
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
                <div>自定义参数 ({{ formData.stationDetails.length }})</div>
              </div>
              <Button @click="addItem" size="small">新增参数</Button>
            </div>

            <div
              v-for="(item, index) in formData.stationDetails"
              :key="index"
              class="relative mb-4 rounded-lg border border-(--border-lighter) bg-(--fill-light) p-4 transition-all hover:shadow-sm"
            >
              <div
                class="mb-3 flex items-center justify-between border-b border-(--border-lighter) pb-2"
              >
                <span class="text-sm font-bold text-(--text-primary)">
                  参数 {{ index + 1 }}
                </span>
                <Button
                  link
                  type="danger"
                  @click="deleteItem(index)"
                  :disabled="formData.stationDetails.length <= 1"
                >
                  删除
                </Button>
              </div>
              <div class="flex flex-wrap justify-between pl-[8px]">
                <div :class="fromClass">
                  <CustomFormItem
                    label="最低仰角(°)"
                    :prop="`stationDetails.${index}.minElevation`"
                    :rules="rules.minElevation"
                    v-model="item.minElevation"
                    form-type="input"
                    :formItemWidth="true"
                    showType="dialog"
                    placeholder="请输入最低仰角"
                  />
                </div>
                <div :class="fromClass">
                  <CustomFormItem
                    label="最高仰角(°)"
                    :prop="`stationDetails.${index}.maxElevation`"
                    :rules="rules.maxElevation"
                    v-model="item.maxElevation"
                    form-type="input"
                    :formItemWidth="true"
                    showType="dialog"
                    placeholder="请输入最高仰角"
                  />
                </div>
                <div :class="fromClass">
                  <CustomFormItem
                    label="频段"
                    :prop="`stationDetails.${index}.frequencyChannel`"
                    :rules="rules.frequencyChannel"
                    v-model="item.frequencyChannel"
                    form-type="select"
                    multiple
                    :options="[
                      {
                        label: 'X',
                        value: 'X',
                      },
                      {
                        label: 'S',
                        value: 'S',
                      },
                    ]"
                    :formItemWidth="true"
                    showType="dialog"
                    placeholder="请选择频段"
                  />
                </div>
                <div :class="fromClass">
                  <CustomFormItem
                    label="功能"
                    :prop="`stationDetails.${index}.function`"
                    :rules="rules.function"
                    v-model="item.function"
                    form-type="select"
                    :formItemWidth="true"
                    showType="dialog"
                    :options="[
                      {
                        label: '测控',
                        value: '测控',
                      },
                      {
                        label: '数传',
                        value: '数传',
                      },
                    ]"
                    placeholder="请选择功能"
                  />
                </div>
              </div>
            </div>
          </div>
        </Form>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose" size="small">取 消</Button>
        <Button
          type="primary"
          @click="handleSave"
          size="small"
          :loading="loading"
        >
          确 定
        </Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store/modules/app'

import { computed, ref, watch } from 'vue'

import { Button, CustomFormItem, Dialog, Form, FormItem } from '@monorepo/ui'

const app = useAppStore()

const props = defineProps<{
  visible: boolean
  title: string
  providerList: any[]
  initData?: any
  isEdit?: boolean
}>()

const emit = defineEmits(['update:visible', 'save'])

const formRef = ref()
const formData = ref<any>({
  stationDetails: [],
})

const providerOptions = computed(() => {
  return (
    props.providerList?.map((item) => ({
      label: item.name,
      value: item.id,
    })) || []
  )
})

const dialogWidth = computed(() => {
  if (app.isMobile) {
    return '100%'
  }
  return '930px'
})

watch(
  () => props.visible,
  (val) => {
    if (val) {
      if (props.initData) {
        formData.value = JSON.parse(JSON.stringify(props.initData))
        if (formData.value.aos == null) {
          formData.value.aos = false
        }
        if (
          !formData.value.stationDetails ||
          formData.value.stationDetails.length === 0
        ) {
          formData.value.stationDetails = [
            {
              minElevation: null,
              maxElevation: null,
              frequencyChannel: null,
              function: null,
            },
          ]
        }
      } else {
        formData.value = {
          aos: false,
          stationDetails: [
            {
              minElevation: null,
              maxElevation: null,
              frequencyChannel: null,
              function: null,
            },
          ],
        }
      }
    }
  }
)

const checkLong = (rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('不能为空'))
  } else {
    callback()
  }
}

const roleValid = (rule: any, value: any, callback: any) => {
  if (value && String(value).trim().length > 0) {
    callback()
  } else {
    callback(new Error('必填项'))
  }
}

const fromClass = computed(() => {
  if (app.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[24px]'
})

const rules = {
  name: [{ required: true, message: '请输入地面站名称', trigger: 'blur' }],
  longitude: [{ required: true, validator: checkLong, trigger: 'blur' }],
  latitude: [{ required: true, validator: checkLong, trigger: 'blur' }],
  manager: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  managerMobile: [
    { required: true, message: '请输入负责人联系方式', trigger: 'blur' },
  ],
  altitude: [{ required: true, message: '请输入高程', trigger: 'blur' }],
  antennaAperture: [
    { required: true, message: '请输入天线口径', trigger: 'blur' },
  ],
  providerId: [{ required: true, message: '请选择运营商', trigger: 'change' }],
  minElevation: [
    { validator: roleValid, required: true, trigger: ['blur', 'change'] },
  ],
  maxElevation: [
    { validator: roleValid, required: true, trigger: ['blur', 'change'] },
  ],
  frequencyChannel: [
    { validator: roleValid, required: true, trigger: ['blur', 'change'] },
  ],
  function: [
    { validator: roleValid, required: true, trigger: ['blur', 'change'] },
  ],
}

const addItem = () => {
  if (!formData.value.stationDetails) formData.value.stationDetails = []
  formData.value.stationDetails.push({
    minElevation: null,
    maxElevation: null,
    frequencyChannel: null,
    function: null,
  })
}

const deleteItem = (index: number) => {
  if (formData.value.stationDetails.length <= 1) return
  formData.value.stationDetails.splice(index, 1)
}

const handleClose = () => {
  emit('update:visible', false)
}

const loading = ref(false)
const handleSave = () => {
  loading.value = true
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      emit('save', formData.value, () => {
        loading.value = false
      })
    } else {
      loading.value = false
    }
  })
}
</script>

<style scoped lang="scss">
.station-dialog {
  overflow: hidden !important;
  :deep(.el-dialog__body) {
    height: calc(100% - 80px);
  }
}

.dialog-content {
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
}

.dialog-body {
  height: 100%;
  width: 100%;
  padding-bottom: 30px;
  padding-left: 20px;

  :deep(.dialog-form-item) {
    padding-top: 0 !important;
  }
}

:deep(.aos-switch-item) {
  align-items: center !important;

  .el-form-item__label {
    margin-bottom: 0 !important;
    height: 32px !important;
    line-height: 32px !important;
  }

  .el-form-item__content {
    line-height: 32px;
  }

  .switch-container {
    width: auto !important;
    margin-left: 0 !important;
  }

  .switch-full-width {
    width: auto !important;
    justify-content: flex-start !important;
  }
}

:deep(.el-dialog__body) {
  height: calc(100% - 80px);
}
</style>

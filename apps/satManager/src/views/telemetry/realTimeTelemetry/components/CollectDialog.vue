<template>
  <div>
    <CustomDialog
      v-model:visible="visible"
      modal
      title="参数分组"
      description="分组信息设置与可见范围控制"
      :tabs="[
        {
          name: 'default',
          label: '分组条件',
          icon: 'file-circle',
        },
      ]"
      @confirm="submit"
    >
      <div class="from px-[48px]">
        <div
          class="h-[80px] border-b-[1px] border-[#36363A] text-[18px] leading-[80px] text-[#E7EFF9] text-[520]"
        >
          分组条件
        </div>

        <div
          class="h-[80px] border-b-[1px] border-[#36363A] text-[18px] leading-[80px]"
        >
          <FormItem
            width="60px"
            offset="8"
            label="组名"
            :required="true"
            formType="select"
            inputWidth="288px"
            labelClassName="label"
            class="add-group-name mb-[12px]"
            formTypeClassName="h-[36px] "
            containerClass="justify-between"
            :addTag="true"
            :rounded="true"
            :options="groupList"
            v-model="form.collect"
            :ref="(el) => setSelectComponent(el, '组名')"
          />
        </div>

        <div
          class="visible-type flex h-[80px] items-center border-b-[1px] border-[#36363A] text-[18px]"
        >
          <FormItem
            label="可见范围"
            offset="8"
            width="60px"
            labelClassName="label"
            form-type="RadioButton"
            containerClass="justify-between w-full"
            v-model="form.visibleType"
            :radioButton="[
              {
                label: '私人可见',
                value: '0',
              },
              // {
              //   label: '公开可见',
              //   value: '1',
              // },
              // {
              //   label: '指定人可见',
              //   value: '2',
              // },
            ]"
          />
        </div>
      </div>
    </CustomDialog>
  </div>
</template>

<script setup lang="ts">
// import ToastUtil from '@/utils/toastUtil'
import { onBeforeMount, onBeforeUnmount, reactive, ref, watch } from 'vue'

import {
  querySubscribeGroup,
  saveAuthRange,
} from '@/api/sat-telemetry/TelemetryFrameModel'
// import CustomDialog from '@/components/CustomDialog.vue'
// import FormItem from '@/components/CustomForm/FormItem.vue'
// import { useFormItem } from '@/hooks/FormItem'
import { useAppStore } from '@/store/modules/app'
import Emits from '@/utils/eventbus'

const app = useAppStore()

const form = reactive({
  visibleType: '0',
  collect: '',
})
const visible = ref(false)
watch([() => visible.value], () => {
  form.collect = ''
})

const _data = ref()
onBeforeMount(() => {
  Emits.$on('showCollectDialog', (data: any) => {
    visible.value = true
    _data.value = data
    getSubscribeParamGroup()
  })
})

// const { setSelectComponent, validateForm } = useFormItem()

/**
 * 获取可选参数
 */
const groupList = ref()
const getSubscribeParamGroup = async () => {
  if (!app.satellite?.id) return
  try {
    const res = await querySubscribeGroup({
      satelliteId: app.satellite.id,
      authType: '0',
    })
    if (res.status) {
      groupList.value = res.info
      console.log(groupList.value, ' --- --11 -----')
    }
  } catch (error) {
    console.log(error, ' --- --11 -----')
  }
}

onBeforeUnmount(() => {
  Emits.$off('showCollectDialog')
})

// 保存分组
const saveLoading = ref(false)
const submit = async () => {
  // if (!validateForm()) {
  //   return
  // }
  saveLoading.value = true
  try {
    const query = {
      satelliteId: app.satellite?.id || -1,
      // id: 0,
      authType: '0',
      authRange: 0,
      refId: _data.value.v || _data.value?.paramId,
      authName: form.collect,
    }
    console.log('🚀 ~ submit ~ query._data:', _data)

    const id = groupList.value.find((i: any) => i.label == form.collect)?.value
    if (id) {
      // @ts-ignore
      query['id'] = id
    }
    const res = await saveAuthRange(query)
    if (res.status) {
      // ToastUtil.success('保存成功')
      Emits.$emit('saveAuthedParamInfo')
    }
  } catch (error) {
    console.log(error)
  } finally {
    saveLoading.value = false
    visible.value = false
  }
}
</script>

<style lang="scss" scoped>
:deep(.form-label) {
  font-size: 14px;
}

:deep(.visible-type) {
  .radio-button-item {
    margin-right: 0;
    margin-left: 24px;
    font-size: 14px;
    background-color: #1c1e23;

    .active {
      color: $primaryColor;
    }

    label {
      font-size: 14px;
    }
  }
}
</style>

<style lang="scss">
.collect-dialog {
  padding: 0 !important;
  overflow: hidden;
}

.add-group-name {
  .p-select-clear-icon {
    top: 63% !important;
    right: 2rem;
    width: 10px !important;
    height: 10px !important;
  }
}

.y-data-select {
  z-index: 99999999 !important;
}

.p-dialog-mask {
  z-index: 9999999 !important;

  .p-dialog-header {
    padding: 16px;

    .p-dialog-title {
      font-size: 16px;
      font-weight: 400;
    }
  }

  .save-content {
    .save-content-item {
      padding: 2px 4px;
      margin-right: 24px;
      cursor: pointer !important;
      user-select: none;
      border: 1px solid #565656;
      border-radius: 4px;

      --p-radiobutton-width: 12px;
      --p-radiobutton-height: 12px;
      --p-radiobutton-checked-border-color: #a9dfd8;
      --p-radiobutton-checked-hover-border-color: #a9dfd8;
      --p-radiobutton-checked-hover-background: #a9dfd8;
      --p-radiobutton-icon-size: 6px;
      --p-radiobutton-checked-background: #a9dfd8;

      :deep(.p-radiobutton-icon) {
        transform: none !important;
      }
    }
  }

  .p-dialog-content {
    padding: 0 !important;
  }
}
</style>

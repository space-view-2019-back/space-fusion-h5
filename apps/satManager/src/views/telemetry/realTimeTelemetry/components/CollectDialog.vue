<template>
  <div>
    <BaseDialog
      v-model:visible="visible"
      modal
      title="添加分组"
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
      <div class="from px-[48px] pt-[20px] pb-[30px]">
        <CustomFormItem
          v-model="form.collect"
          label="组名"
          :required="true"
          form-type="select"
          filterable
          allow-create
          showType="dialog"
          :options="groupList"
        />

        <CustomFormItem
          v-model="form.visibleType"
          label="可见范围"
          form-type="radio"
          showType="dialog"
          :options="[
            {
              label: '私人可见',
              value: '0',
            },
          ]"
        />
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, onBeforeUnmount, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog, Button, CustomFormItem, Form, Input } from '@monorepo/ui'

import {
  querySubscribeGroup,
  saveAuthRange,
} from '@/api/sat-telemetry/TelemetryFrameModel'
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
      console.log(groupList.value, ' --- --querySubscribeGroup -----')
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
  if (!form.collect) {
    ElMessage.warning('请输入组名')
    return
  }
  saveLoading.value = true
  try {
    const query = {
      satelliteId: app.satellite?.id || -1,
      // id: 0,
      authType: '0',
      authRange: 0,
      refId: _data.value.v || _data.value?.paramId,
      authName:
        groupList.value.find((i: any) => i.value == form.collect)?.label ||
        form.collect,
    }

    if (query.authName != form.collect) {
      // @ts-ignore
      query['id'] = form.collect
    }
    const res = await saveAuthRange(query)
    if (res.status) {
      // ToastUtil.success('保存成功')
      ElMessage.success('保存成功')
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

:deep(.left-container) {
  background-color: var(--fill-light) !important;
  .left-tabs {
    background-color: var(--fill-light) !important;
  }
}

:deep(.visible-type) {
  .radio-button-item {
    margin-right: 0;
    margin-left: 24px;
    font-size: 14px;
    background-color: var(--fill-dark);

    .active {
      color: var(--primary-color);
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

.p-dialog-mask {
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

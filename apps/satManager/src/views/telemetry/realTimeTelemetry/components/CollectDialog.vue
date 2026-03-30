<template>
  <div>
    <Dialog v-model:visible="visible" modal title="添加分组" width="700px">
      <div class="from px-[20px] pt-[10px] pb-[30px]">
        <CustomFormItem
          v-model="form.collect"
          label="组名"
          :required="true"
          form-type="select"
          :label-width="100"
          filterable
          allow-create
          showType="dialog"
          :options="groupList"
          :input-full-width="true"
        />

        <!-- <CustomFormItem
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
        /> -->
      </div>
      <template #footer>
        <Button @click="visible = false" size="small">取消</Button>
        <Button
          type="primary"
          @click="submit"
          size="small"
          :loading="saveLoading"
        >
          确定
        </Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, onBeforeUnmount, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog, Button, CustomFormItem, Dialog, Form } from '@monorepo/ui'

import {
  querySubscribeGroup,
  saveAuthRange,
} from '@/api/sat-telemetry/TelemetryFrameModel'
// import FormItem from '@/components/CustomForm/FormItem.vue'
// import { useFormItem } from '@/hooks/FormItem'
import { useAppStore } from '@/store'
import Emits from '@/utils/eventbus'

const app = useAppStore()

const form = reactive({
  visibleType: '0',
  collect: '',
})
const visible = ref(false)
watch([() => visible.value], () => {
  form.collect = ''
  form.collect = sessionStorage.getItem('collect-group') || ''
})

const _data = ref()
const _refIds = ref<string[]>([])
const isBatch = ref(false)
onBeforeMount(() => {
  Emits.$on('showCollectDialog', (data: any) => {
    visible.value = true
    _data.value = data
    isBatch.value = false
    getSubscribeParamGroup()
  })

  Emits.$on('showBatchCollectDialog', (refIds: string[]) => {
    visible.value = true
    _refIds.value = refIds
    isBatch.value = true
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
      groupList.value = res.info || []

      if (!form.collect) {
        form.collect = groupList.value[0]?.value || ''
      } else {
        // 检测是否是对应的包
        const isExist = groupList.value.find(
          (i: any) => i.label == form.collect
        )
        if (isExist) {
          form.collect = isExist.value
        }
      }

      console.log(form.collect, '--form.collect---')
    } else {
      groupList.value = []
    }
  } catch (error) {
    console.log(error)
    groupList.value = []
  }
}

onBeforeUnmount(() => {
  Emits.$off('showCollectDialog')
  Emits.$off('showBatchCollectDialog')
})

// 保存分组
const saveLoading = ref(false)
const submit = async () => {
  if (saveLoading.value) {
    return
  }
  if (!form.collect) {
    ElMessage.warning('请输入组名')
    return
  }
  saveLoading.value = true
  try {
    // 批量收藏使用 refIds 数组，单个收藏使用 refId
    const refIds = isBatch.value
      ? _refIds.value
      : [_data.value.v || _data.value?.paramId]

    const query = {
      satelliteId: app.satellite?.id || -1,
      authType: '0',
      authRange: 0,
      refIds: refIds,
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
      ElMessage.success(isBatch.value ? '批量收藏成功' : '保存成功')
      Emits.$emit('saveAuthedParamInfo')
      Emits.$emit('collectSuccess')
      sessionStorage.setItem('collect-group', form.collect)
      visible.value = false
    }
  } catch (error) {
    console.log(error)
  } finally {
    saveLoading.value = false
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

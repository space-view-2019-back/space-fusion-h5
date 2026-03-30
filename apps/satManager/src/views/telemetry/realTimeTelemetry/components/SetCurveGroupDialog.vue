<template>
  <div>
    <Dialog
      v-model:visible="visible"
      modal
      title="曲线分组 "
      @confirm="submit"
      width="700px"
    >
      <div class="from px-[48px] pt-[20px] pb-[30px]">
        <CustomFormItem
          v-model="collect"
          label="组名"
          :required="true"
          form-type="select"
          :label-width="100"
          filterable
          allow-create
          showType="dialog"
          :options="options"
          :input-full-width="true"
        />

        <!-- <CustomFormItem
          v-model="visibleType"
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
        <Button @click="clone" size="small">取消</Button>
        <Button type="primary" @click="submit" size="small">确定</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
// import CustomSelect from '@/components/CustomSelect/index.vue'
import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'

import { Button, CustomFormItem, Dialog } from '@monorepo/ui'

// import { useFormItem } from '@/hooks/FormItem'
import { useAppStore, useRealTimeTelemetryStore } from '@/store'
import Bus from '@/utils/eventbus'

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

const visible = ref(false)
watch([() => visible.value], () => {
  if (!visible.value) {
    collect.value = 'default'
  }
})

const collect = ref('default')
const visibleType = ref('0')

const options = computed(() => {
  const localParams = RTTStore.userChartParam[app.satellite?.id || ''] || []
  return [
    {
      label: '默认当前分组',
      value: 'default',
    },
    ...localParams.map((item: any) => {
      return {
        label: item.l,
        value: item.v,
      }
    }),
  ]
})

const currentRow = ref<any>()
onBeforeMount(() => {
  Bus.$on('showCurveGroupDialog', (data: any) => {
    currentRow.value = data
    visible.value = true
  })
})

onBeforeUnmount(() => {
  Bus.$off('showCurveGroupDialog')
})

const clone = () => {
  visible.value = false
}

const submit = () => {
  let label = options.value.find((i) => i.value == collect.value)?.label || ''

  // 新增时，label为空，则使用value
  if (!label && collect.value) {
    label = collect.value
  }

  if (collect.value == 'default') {
    if (RTTStore.packType != 'system') {
      const pack = app.satelliteParamList.find(
        (i) => i.v == (currentRow.value.packageId || currentRow.value.k)
      )
      // @ts-ignore
      label = pack?.l || ''
    } else {
      // @ts-ignore
      label = RTTStore.packNodes[RTTStore.currentTab].l || ''
    }
  }
  const data = {
    l: label,
    v: label,
    data: {
      ...currentRow.value,
      id: currentRow.value.paramId || currentRow.value.v,
      paramType: RTTStore.packType,
    },
  }

  RTTStore.setUserChartParam(data)
  Bus.$emit('saveCurveGroup', data)
  visible.value = false
}
</script>

<style scoped lang="scss">
.collect-dialog {
  .p-dialog-header {
    .p-dialog-title {
      font-size: 16px;
    }
  }
}

:deep(.left-container) {
  background-color: var(--fill-light) !important;
  .left-tabs {
    background-color: var(--fill-light) !important;
  }
}
</style>

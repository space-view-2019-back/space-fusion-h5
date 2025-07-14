<template>
  <div>
    <CustomDialog
      v-model:visible="visible"
      modal
      title="曲线分组 "
      description="曲线展示信息"
      :tabs="[
        {
          name: 'default',
          label: '分组条件',
          icon: 'file-circle',
        },
      ]"
      @confirm="submit"
    >
      <div class="from p-3 px-10">
        <div
          class="h-[80px] border-b-[1px] border-[#36363A] text-[18px] leading-[80px] text-[#E7EFF9] text-[520]"
        >
          分组条件
        </div>

        <div
          class="h-[80px] border-b-[1px] border-[#36363A] text-[18px] leading-[80px]"
        >
          <FormItem
            width="70px"
            offset="8"
            label="组名"
            :required="true"
            formType="select"
            inputWidth="288px"
            labelClassName="label"
            formTypeClassName="h-[36px] "
            class="add-group-name mb-[12px]"
            containerClass="justify-between"
            :addTag="true"
            :rounded="true"
            :options="options"
            v-model="collect"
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
            v-model="visibleType"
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
// import CustomSelect from '@/components/CustomSelect/index.vue'
import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'

import { useFormItem } from '@/hooks/FormItem'
import { useAppStore } from '@/store/modules/app'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'
import Bus from '@/utils/eventbus'

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

const visible = ref(false)
watch([() => visible.value], () => {
  if (!visible.value) {
    collect.value = { label: '默认当前分组', id: 'default' }
  }
})

const collect = ref({ label: '默认当前分组', id: 'default' })
const visibleType = ref('0')

const options = computed(() => {
  const localParams = RTTStore.userChartParam[app.satellite?.id || ''] || []
  return [
    {
      label: '默认当前分组',
      id: 'default',
    },
    ...localParams.map((item: any) => {
      return {
        label: item.l,
        id: item.v,
      }
    }),
  ]
})

const { setSelectComponent, validateForm } = useFormItem()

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
  if (!app.satellite?.id) return
  let label = collect.value

  if (collect.value.id == 'default') {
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
</style>

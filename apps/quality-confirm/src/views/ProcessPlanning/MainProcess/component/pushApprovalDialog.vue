<template>
  <div class>
    <Dialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      append-to-body
      title="发起流程"
      customClass="classify-dialog"
    >
      <div class="mt-[12px] h-[60vh]" ref="container">
        {{ pushApprovalNodeList }}
        <Form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="200px"
          label-position="left"
          v-auto-animate
          :autoItemWidth="true"
          require-asterisk-position="left"
          class="h-full"
          :scrollToError="true"
          :scroll-into-view-options="{
            block: 'center',
            behavior: 'smooth',
          }"
          :style="{
            padding: appStore.isMobile ? '0 20px ' : '0 10px 0 20px',
          }"
        >
          <template v-for="(item, index) in templateList" :key="item.id">
            <CustomFormItem
              form-type="userSelectSearch"
              :label="item.nodeName"
              :prop="item.required ? `templateList[${index}].leader` : ''"
              show-type="dialog"
              :props="{
                multiple: item.nodeType == NodeType.APPROVER_MULTIPLE,
              }"
              :options="ProcessPlanning.userSelect"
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
            >
              <!-- <Cascader



                  v-if="
                item.nodeType == NodeType.APPROVER_SINGLE ||
                item.nodeType == NodeType.APPROVER_MULTIPLE
              "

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
              /> -->
            </CustomFormItem>
          </template>
        </Form>
      </div>

      <template #footer>
        <Button type="primary" size="small" @click="_visible = false">
          确定
        </Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import lowCodeAPI from '@common/api/low-code'
import { Search } from '@element-plus/icons-vue'
import { NodeType } from '@oa/views/H5/enum'
import { useAppStore } from '@quality/store'
import { useProcessPlanningStore } from '@quality/store/modules/ProcessPlanning'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, CustomFormItem, Dialog, Form, Input } from '@monorepo/ui'

const ProcessPlanning = useProcessPlanningStore()
const templateList = computed(() => {
  return ProcessPlanning.pushApprovalNodeList
})
const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const appStore = useAppStore()

const form = ref({})
const rules = ref({})

// 在 script 部分
const getValidator = (item: any) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (Array.isArray(item.leader) && item.leader?.length) {
      callback()
    } else {
      callback(new Error('请选择'))
    }
  }
}

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>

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
      <div class="mt-[12px] h-[60vh] pl-[10px]" ref="container">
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
              v-model="item.value"
              form-type="userSelectSearch"
              :label="item.nodeName"
              :prop="item.required ? `templateList[${index}].value` : ''"
              show-type="dialog"
              :props="{
                multiple: item.nodeType == NodeType.APPROVER_MULTIPLE,
              }"
              :userNicknameMap="ProcessPlanning.userNicknameMap"
              :required="item.required"
              :options="ProcessPlanning.userSelect"
              :inputFullWidth="true"
              label-position="top"
              :rules="
                item.required
                  ? [
                      {
                        required: true,
                        message: `请选择${item.nodeName}`,
                        validator: getValidator(item),
                      },
                    ]
                  : []
              "
            ></CustomFormItem>
          </template>
        </Form>
      </div>

      <template #footer>
        <Button type="primary" size="small" @click="submit">确定</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import lowCodeAPI from '@common/api/low-code'
import { Search } from '@element-plus/icons-vue'
import { NodeType } from '@oa/views/H5/enum'
import { pushApprovalApi } from '@quality/api/process'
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

import { ElMessage, FormInstance } from 'element-plus'

import { Button, CustomFormItem, Dialog, Form, Input } from '@monorepo/ui'

const ProcessPlanning = useProcessPlanningStore()
const pushApprovalNodeList = computed(() => {
  return ProcessPlanning.pushApprovalNodeList
})

const templateList = ref<any[]>([])

// 获取模板列表
const getTemplateList = () => {
  return pushApprovalNodeList.value.map((item: any) => {
    if (item.nodeType == NodeType.APPROVER_MULTIPLE) {
      return {
        ...item,
        value: item.handleInfos.map((i: any) => i.id) || [],
      }
    }

    return {
      ...item,
      value: item.handleInfos?.[0]?.id || '',
    }
  })
}
watch([() => pushApprovalNodeList.value], () => {
  templateList.value = getTemplateList()
})

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    currentNodeId: string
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

const formRef = ref<FormInstance>()
const submit = () => {
  formRef.value?.validate(async (valid: any) => {
    if (valid) {
      console.log(form.value, 'form.value')
      console.log(templateList.value, 'templateList.value')
      console.log(props.currentNodeId, 'props.currentNodeId')

      const res = await pushApprovalApi({
        versionId: props.currentNodeId,
        nodeVos: templateList.value.map((item: any) => ({
          ...item,
          handleInfos: Array.isArray(item.value)
            ? item.value.map((i: any) => ({
                id: ProcessPlanning.userMap[i]?.value,
                nickname: ProcessPlanning.userMap[i]?.label,
                deptId: ProcessPlanning.userMap[i]?.key1,
                avatar: ProcessPlanning.userMap[i]?.key,
              }))
            : [
                {
                  id: ProcessPlanning.userMap[item.value]?.value,
                  nickname: ProcessPlanning.userMap[item.value]?.label,
                  deptId: ProcessPlanning.userMap[item.value]?.key1,
                  avatar: ProcessPlanning.userMap[item.value]?.key,
                },
              ],
        })),
      })
      if (res.status) {
        ElMessage.success('发起成功')
        _visible.value = false
        eventbus.$emit('refreshVersionProcessList')
        eventbus.$emit('refreshProcessList')
      }
    }
  })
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
  if (props.visible) {
    form.value = {}
  }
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

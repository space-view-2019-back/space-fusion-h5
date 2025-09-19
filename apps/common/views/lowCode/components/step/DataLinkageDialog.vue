<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      append-to-body
      customClass="data-linkage-dialog"
    >
      <template #right-header>
        <div class="header-content">
          <div class="header-title">数据联动设置</div>
          <div class="header-desc">
            数据联动可以关联其它表单的数据，实现填写自动化。
          </div>
        </div>
      </template>
      <div class="dialog-content" ref="container">
        <div class="content-spacer"></div>
        <Form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="200px"
          label-position="left"
          v-auto-animate
          :autoItemWidth="true"
          require-asterisk-position="left"
          :scrollToError="true"
          :scroll-into-view-options="{
            block: 'center',
            behavior: 'smooth',
          }"
          class="h-full"
          :style="{
            padding: appStore.isMobile ? '0 20px ' : '0 10px 0 20px',
          }"
        >
          <!-- <CustomFormItem
            v-model="form.appId"
            showType="dialog"
            prop="appId"
            form-type="select"
            label="联动应用"
            :options="[
              {
                value: '1',
                label: '1',
              },
              {
                value: '2',
                label: '2',
              },
            ]"
            placeholder="请选择联动应用"
            :isMobile="appStore.isMobile"
            :clearable="false"
            :showSelectBorder="true"
          /> -->

          <CustomFormItem
            v-model="form.formId"
            showType="dialog"
            prop="formId"
            form-type="select"
            label="联动表单"
            :options="[
              {
                value: '1',
                label: '1',
              },
              {
                value: '2',
                label: '2',
              },
            ]"
            placeholder="请选择联动表单"
            :isMobile="appStore.isMobile"
            :clearable="false"
            :showSelectBorder="true"
          />

          <CustomFormItem
            v-model="form.formId"
            showType="dialog"
            prop="formId"
            form-type=""
            label="满足以下条件时"
            :isMobile="appStore.isMobile"
            :clearable="false"
            :showSelectBorder="true"
            :className="' w-full flex'"
          >
            <div class="condition-group-container">
              <div
                class="condition-group"
                v-for="item in form.condition"
                :key="item.subKey"
              >
                <SelectV2
                  v-model="item.subKey"
                  placeholder="请选择"
                  :options="[
                    {
                      value: '1',
                      label: '1',
                    },
                  ]"
                ></SelectV2>

                <SelectV2
                  v-model="item.judging"
                  placeholder="请选择条件"
                  :options="[
                    {
                      value: '1',
                      label: '1',
                    },
                  ]"
                ></SelectV2>

                <SelectV2
                  v-model="item.targetType"
                  placeholder="请选择"
                  :options="[
                    {
                      value: '当前表字段',
                      label: '当前表字段',
                    },
                    {
                      value: '自定义',
                      label: '自定义',
                    },
                  ]"
                ></SelectV2>

                <SelectV2
                  v-model="item.targetControl"
                  placeholder="请选择目标控件 "
                  :options="[
                    {
                      value: '当前表',
                      label: '当前表',
                    },
                  ]"
                ></SelectV2>

                <Button
                  type="primary"
                  size="small"
                  @click="deleteCondition(item)"
                >
                  删除行
                </Button>
              </div>
              <div class="add-condition-btn">
                <Button type="primary" size="small" @click="addCondition">
                  添加条件
                </Button>
              </div>
            </div>
          </CustomFormItem>

          <CustomFormItem
            v-model="form.formId"
            showType="dialog"
            prop="formId"
            form-type=""
            label="触发以下联动"
            :isMobile="appStore.isMobile"
            :clearable="false"
            :showSelectBorder="true"
            :className="' w-full flex'"
          >
            <div class="condition-group-container">
              <div class="condition-group">
                <Input
                  :value="'1111'"
                  placeholder="请输入"
                  disabled
                  style="flex: 1"
                />
                <div style="margin: 0 10px">联动显示</div>
                <SelectV2
                  v-model="form.triggerType"
                  style="flex: 1"
                  placeholder="请选择"
                  :options="[
                    {
                      value: '1',
                      label: '1',
                    },
                  ]"
                ></SelectV2>
                <div style="margin: 0 10px">的值</div>
              </div>
            </div>
          </CustomFormItem>
        </Form>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  Input,
  Select,
  SelectOption,
  SelectV2,
} from '../../../../../../packages/ui'
import { useAppStore, useLowCode } from '../../../../store'
import eventbus from '../../../../utils/eventbus'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const appStore = useAppStore()
const lowCodeStore = useLowCode()

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const generateRandomValue = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  )
}

const form = ref({
  formId: '',
  condition: [
    {
      _id: generateRandomValue(),
      subKey: '',
      judging: '',
      targetControl: '',
      targetType: '',
    },
  ],
  conditionType: '',
  conditionField: '',
  conditionTable: '',
})
const rules = ref({})

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'update:form', form: any): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  emit('update:form', form.value)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  emit('update:form', form.value)
})

const addCondition = () => {
  form.value.condition.push({
    _id: generateRandomValue(),
    subKey: '',
    judging: '',
    targetType: '',
    targetControl: '',
  })
}

const deleteCondition = (data: any) => {
  form.value.condition = form.value.condition.filter(
    (item: any) => (item.id || item._id) !== (data.id || data._id)
  )
}
</script>

<style lang="scss">
.data-linkage-dialog {
  // 新增的 CSS 样式类
  .header-content {
    flex: 1 1 0%;
  }

  .header-title {
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .header-desc {
    font-size: 12px;
    color: var(--text-regular);
  }

  .dialog-content {
    margin-top: 12px;
    height: calc(100% - 20px);
  }

  .content-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .button-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .add-icon {
    cursor: pointer;
  }

  .button-text {
    margin-left: 4px;
  }

  .content-spacer {
    margin-top: 12px;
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
  }
  .left-container {
    display: none !important;
  }

  .condition-group-container {
    width: 100%;
  }

  .condition-group {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }

  .add-condition-btn {
    margin-top: 10px;
    width: 100%;
    display: flex;
    justify-content: flex-end;
  }
}
</style>

<template>
  <div>
    <BaseDialog
      width="50%"
      v-model:visible="_visible"
      :showFullScreen="true"
      @confirm="onSubmitTreatHandle"
      customClass="add-or-update-data-base-dialog"
      id="add-or-update-data-base-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">创建知识库</div>
        </div>
      </template>
      <div class="permission-dialog" :class="{ 'vx-loading': saveLoading }">
        <div class="text-(--text-regular)">配置知识库基础信息、权限配置</div>

        <div class="data-base-form mt-[15px] px-[10px]">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
          >
            <CustomFormItem
              v-model="form.name"
              form-type="input"
              label="知识库名称"
              placeholder="请输入知识库名称"
              required
              showType="dialog"
              prop="name"
            />

            <CustomFormItem
              v-model="form.collaboratorIdList"
              form-type="userSelect"
              label="协作人员"
              placeholder="请选择"
              required
              showType="dialog"
              :isMobile="AppStore.isMobile"
              prop="collaboratorIdList"
              :options="DBStore.userSelect"
              :userNicknameMap="DBStore.userNicknameMap"
            />

            <CustomFormItem
              v-model="form.viewerIdList"
              form-type="userSelect"
              label="查看人员"
              placeholder="请选择"
              required
              showType="dialog"
              :isMobile="AppStore.isMobile"
              prop="viewerIdList"
              :options="DBStore.userSelect"
              :userNicknameMap="DBStore.userNicknameMap"
            />

            <CustomFormItem
              v-model="form.remark"
              label="备注"
              form-type="input"
              type="textarea"
              placeholder="请输入备注"
              showType="dialog"
              prop="remark"
              autosize
            />
          </Form>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Key, Setting, User } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { computed, defineEmits, onMounted, ref, watch } from 'vue'

import type { FormInstance, FormRules } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { BaseDialog, Button, CustomFormItem, Form } from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import type { DatasetRecord } from '@/api/reg-dataset/types'
import { useAppStore, useDataBaseStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useDataBase } from '../hooks/dataBase'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const DBStore = useDataBaseStore()
const AppStore = useAppStore()
const { form, rules, formRef, submitTreatHandle, saveLoading } = useDataBase()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})
watch([() => props.visible], (newVal) => {
  _visible.value = props.visible
})

const onSubmitTreatHandle = () => {
  submitTreatHandle(() => {
    _visible.value = false
  })
}

function close() {
  // 关闭弹窗逻辑
}

function onManage() {
  // 实现管理功能
}

function onAdd() {
  // 实现添加功能
}

onMounted(() => {
  eventbus.$on('knowledgeBaseEdit', (data: DatasetRecord) => {
    console.log('knowledgeBaseEdit', data)
    if (data && data.id) {
      try {
        const _data = cloneDeep(data)
        // @ts-ignore
        _data.collaboratorIdList = JSON.parse(_data.collaboratorIds)
        // @ts-ignore
        _data.viewerIdList = JSON.parse(_data.viewerIds)
        form.value = _data
      } catch (error) {
        console.log(error, 'error')
      }
    }
    _visible.value = true
  })
})
</script>

<style scoped lang="scss">
.title {
  font-size: var(--text-20);
  font-weight: 600;
}
.permission-dialog {
  color: var(--text-primary);
}

#add-or-update-data-base-dialog {
  :deep(.custom-dialog) {
    .left-container {
      display: none;
    }
    .right-container {
      padding: 31px 64px;
    }
    .right-footer {
      button {
        margin-right: 0 !important;
        &:hover {
          background-color: var(--form-border) !important;
          color: var(--text-primary) !important;
          span {
            color: var(--text-primary) !important;
          }
        }
      }
    }
  }
}
</style>

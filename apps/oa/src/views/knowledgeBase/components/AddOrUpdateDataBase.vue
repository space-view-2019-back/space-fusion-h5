<template>
  <div>
    <BaseDialog
      width="50%"
      v-model:visible="_visible"
      :showFullScreen="true"
      destroy-on-close
      @confirm="onSubmitTreatHandle"
      customClass="add-or-update-data-base-dialog"
      id="add-or-update-data-base-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑知识库' : '创建知识库' }}
          </div>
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
              :isMobile="AppStore.isMobile"
              clearable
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
              v-model="form.viewType"
              form-type="radio"
              label="查看权限"
              placeholder="请选择"
              required
              showType="dialog"
              :isMobile="AppStore.isMobile"
              prop="viewType"
              :options="[
                { label: '所有人', value: ViewType.ALL },
                { label: '查看人员', value: ViewType.VIEWER },
              ]"
            />

            <CustomFormItem
              v-if="form.viewType == ViewType.VIEWER"
              v-model="form.viewerIdList"
              form-type="userSelect"
              label="查看人员"
              placeholder="请选择"
              required
              showType="dialog"
              :isMobile="AppStore.isMobile"
              prop="viewerIdList"
              :options="DBStore.userSelect"
              :defaultUser="defaultViewerIdList"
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
              :isMobile="AppStore.isMobile"
            />
          </Form>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import type { DatasetRecord } from '@oa/api/reg-dataset/types'
import { useAppStore, useDataBaseStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { BaseDialog, CustomFormItem, Form } from '@monorepo/ui'

import { ViewType } from '../enum'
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
const UserStore = useUserStore()
const { form, rules, formRef, submitTreatHandle, saveLoading, resetForm } =
  useDataBase()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    resetForm()
    return
  }

  if (!form.value.id) {
    form.value.collaboratorIdList = [UserStore.userInfo?.userId || '']
  }
})
watch([() => props.visible], (newVal) => {
  _visible.value = props.visible
})

const onSubmitTreatHandle = () => {
  submitTreatHandle(() => {
    _visible.value = false
  })
}

const defaultViewerIdList = ref<any[]>([])
watch([() => form.value.collaboratorIdList], () => {
  if (form.value.collaboratorIdList) {
    defaultViewerIdList.value = [...form.value.collaboratorIdList]
  }
})

onMounted(() => {
  eventbus.$on('knowledgeBaseEdit', (data: DatasetRecord) => {
    resetForm()
    _visible.value = true

    if (data && data.id) {
      nextTick(() => {
        try {
          const _data = cloneDeep(data)
          // @ts-ignore
          _data.collaboratorIdList = JSON.parse(_data.collaboratorIds)
          // @ts-ignore
          _data.viewerIdList = JSON.parse(_data.viewerIds)
          // @ts-ignore
          form.value = _data


          console.log(_data.viewType, 'viewType')

          form.value.viewType = String(_data.viewType) as
            | ViewType.ALL
            | ViewType.VIEWER

          form.value.viewerIdList = JSON.parse(_data.viewerIds)
          setTimeout(() => {
            form.value.viewerIdList = JSON.parse(_data.viewerIds)
          }, 100)
        } catch (error) {
          console.log(error, 'error')
        }
      })
    }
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

:deep(.add-or-update-data-base-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

#add-or-update-data-base-dialog {
  :deep(.custom-dialog) {
    .left-container {
      display: none;
    }

    .right-container {
      background-color: var(--bg-page) !important;
      padding: 31px 64px;
    }

    .right-footer {
      button {
        margin-right: 0 !important;
        color: var(--text-primary) !important;
        background-color: var(--info-color) !important;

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

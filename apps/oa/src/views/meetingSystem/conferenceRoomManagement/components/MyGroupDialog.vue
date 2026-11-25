<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="appStore.isMobile ? false : true"
      :isFullScreen="appStore.isMobile ? true : false"
      destroy-on-close
      :customClass="
        appStore.isMobile
          ? 'my-group-dialog-mobile my-group-dialog'
          : 'my-group-dialog'
      "
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="w-full text-xl font-bold text-(--text-primary)">
            <div>群组管理</div>
          </div>
        </div>
      </template>
      <div
        class="show-scrollbar mt-[12px] h-[calc(100%-20px)] overflow-y-auto"
        ref="container"
      >
        <div class="relative pl-[10px]">
          <FormItemTitle title="群组管理" />
          <Button
            class="absolute top-0 right-0"
            size="small"
            @click="addVisible = true"
          >
            添加群组
          </Button>
        </div>
        <div class="flex h-[calc(100%-100px)] items-center justify-between">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="300px"
            label-position="left"
            v-auto-animate
            require-asterisk-position="left"
            class="h-full w-full pb-[30px] pl-[10px]"
            :autoItemWidth="true"
            :scrollToError="true"
            :scroll-into-view-options="{
              block: 'center',
              behavior: 'smooth',
            }"
          >
            <CustomFormItem
              v-model="form.name"
              label="搜索"
              prop="name"
              form-type="input"
              showType="dialog"
              label-position="top"
              :inputFullWidth="true"
              placeholder="群组名称搜索"
            />

            <div ref="tableContainer" class="h-[calc(100%-100px)]">
              <vxe-table
                :height="height"
                :data="tableData"
                :row-config="{ isHover: true }"
              >
                <vxe-column type="seq" title="序号" width="80" align="center" />
                <vxe-column field="groupName" title="群组名称">
                  <template #default="{ row }">
                    <div class="flex items-center gap-2">
                      {{ row.groupName }}
                      <Tag
                        :type="
                          row.viewType === ViewTypeEnum.PUBLIC
                            ? 'success'
                            : 'warning'
                        "
                        effect="plain"
                        size="small"
                      >
                        {{
                          row.viewType === ViewTypeEnum.PUBLIC
                            ? '所有人'
                            : '个人'
                        }}
                      </Tag>
                    </div>
                  </template>
                </vxe-column>
                <vxe-column field="groupUserIdList" title="参与成员">
                  <template #default="{ row }">
                    <div class="flex flex-wrap items-center gap-[10px]">
                      <Tag
                        v-for="item in row.groupUserIdList"
                        :key="item"
                        type="primary"
                        effect="plain"
                        size="small"
                      >
                        {{ meetingSystemStore.userNicknameMap[item] }}
                      </Tag>
                    </div>
                  </template>
                </vxe-column>

                <vxe-column
                  field="action"
                  title="操作"
                  width="140"
                  align="center"
                >
                  <template #default="{ row }">
                    <Button
                      type="primary"
                      size="small"
                      @click="handleEdit(row)"
                    >
                      编辑
                    </Button>
                    <Button
                      type="danger"
                      size="small"
                      @click="handleDelete(row)"
                    >
                      删除
                    </Button>
                  </template>
                </vxe-column>
              </vxe-table>
            </div>
          </Form>
        </div>
      </div>

      <template #footer>
        <span></span>
      </template>
    </BaseDialog>

    <Dialog
      v-model:visible="addVisible"
      :title="addGroupForm.id ? '编辑群组' : '添加群组'"
      :width="appStore.isMobile ? '90%' : '40%'"
      append-to-body
    >
      <FormItemTitle title="基本信息" />
      <Form
        :model="addGroupForm"
        :rules="addGroupRules"
        label-width="100px"
        class="pb-[30px]"
        ref="addGroupFormRef"
      >
        <CustomFormItem
          v-model="addGroupForm.groupName"
          label="群组名称"
          showType="dialog"
          prop="groupName"
          label-position="top"
          form-type="input"
          :inputFullWidth="true"
          placeholder="请输入群组名称"
        />

        <CustomFormItem
          v-model="addGroupForm.viewType"
          label="查看类型"
          showType="dialog"
          prop="viewType"
          label-position="top"
          form-type="select"
          :inputFullWidth="true"
          :options="viewTypeOptions"
          placeholder="请选择查看类型"
        />

        <CustomFormItem
          v-model="addGroupForm.groupUserIdList"
          label="群组成员"
          showType="dialog"
          prop="groupUserIdList"
          label-position="top"
          form-type="userSelectSearch"
          :inputFullWidth="true"
          :is-mobile="appStore.isMobile"
          :options="meetingSystemStore.userSelect"
          :user-nickname-map="meetingSystemStore.userNicknameMap"
          placeholder="请输入群组名称"
        />
      </Form>

      <template #footer>
        <Button @click="addVisible = false" size="small">取消</Button>
        <Button type="primary" @click="handleSubmit" size="small">确定</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ViewTypeEnum } from '@oa/api/space-cloud-office-platform/meetingRoom'
import {
  useAppStore,
  useMeetingSystemStore,
  useThemeStore,
  useUserStore,
} from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Dialog,
  ExamineProcess,
  Form,
  FormItemTitle,
  Tag,
  UserSelectSearch,
} from '@monorepo/ui'

import useMyGroup from '../hooks/myGroup'

const tableContainer = ref<HTMLDivElement>()
const { height } = useElementSize(tableContainer)

const container = ref<HTMLDivElement>()
const themeStore = useThemeStore()
const appStore = useAppStore()
const meetingSystemStore = useMeetingSystemStore()

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const {
  myGroupList,
  addVisible,
  addGroupForm,
  addGroupRules,
  addGroupFormRef,
  submit,
  getMyGroupList,
  handleEdit,
  handleDelete,
} = useMyGroup()

const viewTypeOptions = [
  { label: '个人', value: ViewTypeEnum.PRIVATE },
  { label: '所有人', value: ViewTypeEnum.PUBLIC },
]

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)

watch([() => _visible.value], () => {
  emit('update:visible', _visible.value)
  if (!_visible.value) {
    form.value = {
      name: '',
    }
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (props.visible) {
    getMyGroupList()
  }
})

const form = ref({
  name: '',
})

const tableData = computed(() => {
  if (!form.value.name) {
    return myGroupList.value
  }

  return myGroupList.value.filter((item) => {
    return PinyinMatch.match(item.groupName, form.value.name)
  })
})

const rules = ref({
  name: [{ required: true, message: '输入群组名称', trigger: 'blur' }],
})

const ProcessInfo = ref<any>({
  processNodeList: [],
})

const visibleExamineProcess = ref(false)

const loading = ref(false)

const formRef = ref<FormInstance>()
const handleSubmit = () => {
  addGroupFormRef.value?.validate((valid: any) => {
    if (valid) {
      submit()
    }
  })
}

onMounted(() => {
  eventbus.$on('showAdjustDialog', (row: any) => {
    _visible.value = true
    form.value = {
      ...row,
    }
  })
})

onBeforeUnmount(() => {
  eventbus.$off('showAdjustDialog')
})

const save = () => {
  console.log('save')
}

const uploadFileApi = (file: File) => {
  console.log('uploadFileApi', file)
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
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
    display: none !important;
  }
}

:deep(.my-group-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  .el-form-item {
    &::after {
      display: none !important;
    }
  }

  &.my-group-dialog-mobile {
    .right-container {
      padding: 10px 20px !important;

      .right-footer {
        button {
          width: auto !important;
          font-size: 12px !important;
          padding: 5px 11px !important;
          height: 28px !important;
        }
      }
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

.show-scrollbar {
  padding-right: 8px;
  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 8px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

/* vxe-table 恢复 */
.vxe-table {
  .vxe-table--scroll-y-handle {
    scrollbar-width: thin !important;
  }
  .vxe-table--scroll-x-handle {
    scrollbar-width: thin !important;
  }
}

:deep(.el-form-item__label) {
  padding-bottom: 0px !important;
}
</style>

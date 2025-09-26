<template>
  <div>
    <Dialog
      v-model:visible="_visible"
      destroy-on-close
      title="批量设置上级领导"
      width="40%"
    >
      <div class="my-[12px]" ref="container">
        <Form
          ref="formRef"
          :model="form"
          label-width="200px"
          label-position="left"
          v-auto-animate
          :autoItemWidth="true"
          :scrollToError="true"
          :scroll-into-view-options="{
            block: 'center',
            behavior: 'smooth',
          }"
          require-asterisk-position="left"
          class="h-full w-full"
          :style="{
            padding: appStore.isMobile ? '0 20px ' : '0 10px 0 20px',
          }"
        >
          <CustomFormItem
            v-model="form.parentId"
            showType="dialog"
            prop="parentId"
            form-type=""
            label="汇报类型（行政）"
            className="w-full"
            placeholder="请选择汇报类型（行政）"
          >
            <UserSelectSearch
              v-model="form.parentId"
              :options="Profile.userSelect"
              :Base="{ ...Profile, userListAllMap: Profile.userNicknameMap }"
              :userDialogTitle="`汇报类型（行政）`"
              :inputFull="true"
              :leftBorderRadius="true"
            />
          </CustomFormItem>

          <CustomFormItem
            v-model="form.buParentId"
            showType="dialog"
            prop="buParentId"
            form-type=""
            label="汇报类型（业务）"
            className="w-full"
            placeholder="请选择汇报对象（业务）"
          >
            <UserSelectSearch
              v-model="form.buParentId"
              :options="Profile.userSelect"
              :Base="{ ...Profile, userListAllMap: Profile.userNicknameMap }"
              :userDialogTitle="`汇报对象（业务）`"
              :inputFull="true"
              :leftBorderRadius="true"
            />
          </CustomFormItem>
        </Form>
      </div>

      <template #footer>
        <div class="flex justify-end">
          <Button @click="handleCancel" size="small">取消</Button>
          <Button type="primary" @click="handleSubmit" size="small">
            确定
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { batchUpdateParentIdApi } from '@oa/api/userProfile'
import { useAppStore, useProfileStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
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
  Button,
  CustomFormItem,
  Dialog,
  Form,
  UserSelectSearch,
} from '@monorepo/ui'

const container = ref<HTMLDivElement>()

const appStore = useAppStore()
const Profile = useProfileStore()

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    resetForm()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const userIdList = ref<string[]>([])
const form = ref({
  parentId: '',
  buParentId: '',
})

const formRef = ref<any>()

const resetForm = () => {
  form.value = {
    parentId: '',
    buParentId: '',
  }
  userIdList.value = []
}

const handleSubmit = async () => {
  if (!userIdList.value.length) {
    ElMessage.warning('请选择用户')
    return
  }

  const res = await batchUpdateParentIdApi({
    userIdList: userIdList.value,
    parentId: form.value.parentId,
    buParentId: form.value.buParentId,
  })
  if (res.status) {
    ElMessage.success('设置成功')
    resetForm()
    _visible.value = false
    emit('refresh')
  }
}

const handleCancel = () => {
  _visible.value = false
}

onMounted(() => {
  eventbus.$on('batchSetLeader', (userIds: string[]) => {
    if (!userIds.length) {
      ElMessage.warning('请选择用户')
      return
    }
    _visible.value = true
    userIdList.value = userIds
  })
})

onBeforeUnmount(() => {
  eventbus.$off('batchSetLeader')
})
</script>

<style scoped lang="scss"></style>

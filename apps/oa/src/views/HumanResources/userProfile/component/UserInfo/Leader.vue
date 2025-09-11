<template>
  <Form
    ref="formRef"
    :model="form"
    :rules="rules"
    label-width="150px"
    label-position="left"
    v-auto-animate
    :autoItemWidth="true"
    require-asterisk-position="left"
    class="h-full pl-[20px]"
    :scrollToError="true"
    :scroll-into-view-options="{
      block: 'center',
      behavior: 'smooth',
    }"
  >
    <div
      class="mt-[38px] mb-[16px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
    >
      <span
        class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
      ></span>
      基本信息
    </div>

    <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
      <div :class="fromClass">
        <CustomFormItem
          :value="'行政'"
          showType="dialog"
          prop="gender"
          form-type="input"
          label="汇报类型"
          placeholder="请选择汇报类型"
          disabled
          required
          :options="[{ label: '行政', value: '行政' }]"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.parentId"
          showType="dialog"
          prop="parentId"
          form-type=""
          label="汇报对象"
          placeholder="请选择汇报对象"
          label-position="top"
          :inputFullWidth="true"
        >
          <UserSelectSearch
            v-model="form.parentId"
            :options="Profile.userSelect"
            :Base="{ ...Profile, userListAllMap: Profile.userNicknameMap }"
            :userDialogTitle="`汇报对象`"
            :inputFull="true"
            :leftBorderRadius="true"
            :disabled="!props.currentUser?.userId"
            class="!bg-(--user-select-bg)"
          />
        </CustomFormItem>
      </div>

      <div :class="fromClass">
        <CustomFormItem
          :value="'业务'"
          showType="dialog"
          prop="gender"
          form-type="input"
          label="汇报类型"
          placeholder="请选择汇报类型"
          disabled
          required
          :options="[{ label: '业务', value: '业务' }]"
          label-position="top"
          :inputFullWidth="true"
        />
      </div>
      <div :class="fromClass">
        <CustomFormItem
          v-model="form.buParentId"
          showType="dialog"
          prop="buParentId"
          form-type=""
          label="汇报对象"
          placeholder="请选择汇报对象"
          label-position="top"
          :inputFullWidth="true"
        >
          <UserSelectSearch
            v-model="form.buParentId"
            :options="Profile.userSelect"
            :Base="{ ...Profile, userListAllMap: Profile.userNicknameMap }"
            :userDialogTitle="`汇报对象`"
            :inputFull="true"
            :leftBorderRadius="true"
            class="!bg-(--user-select-bg)"
          />
        </CustomFormItem>
      </div>
    </div>
  </Form>
</template>

<script setup lang="ts">
import {
  computed,
  defineEmits,
  defineExpose,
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
  DatePicker,
  Form,
  Input,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

import { userLeaderIdApi } from '@oa/api/userProfile'
import { useAppStore } from '@oa/store'
import { useProfileStore } from '@oa/store/modules/profile'
import eventbus from '@oa/utils/eventbus'

const props = defineProps<{
  currentUser: any
  activeTab: string
}>()

const appStore = useAppStore()
const Profile = useProfileStore()

const form = ref({
  parentId: '',
  buParentId: '',
})

watch(
  [() => props.currentUser],
  () => {
    if (props.currentUser) {
      form.value = {
        ...form.value,
        ...props.currentUser,
      }
    }
  },
  {
    immediate: true,
    deep: true,
  }
)

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[12px]'
})

const rules = ref({
  // 上级领导
  parentId: [{ required: true, message: '请选择上级领导', trigger: 'blur' }],
  // 上级领导 业务
  buParentId: [
    { required: true, message: '请选择上级领导 业务', trigger: 'blur' },
  ],
})

watch([() => form.value.parentId], () => {
  handleLeaderConfirm('parentId')
})

watch([() => form.value.buParentId], () => {
  handleLeaderConfirm('buParentId')
})

const handleLeaderConfirm = async (leaderType: string) => {
  if (!props.currentUser?.userId) {
    return ElMessage.warning('请先选择用户')
  }
  if (!leaderType || props.activeTab != 'leader') {
    return
  }

  try {
    const data: any = {
      userId: props.currentUser?.userId,
    }

    data[leaderType] = form.value[leaderType as keyof typeof form.value]

    if (!data[leaderType]) {
      return ElMessage.warning('请选择上级领导')
    }

    const res = await userLeaderIdApi(data)
    if (res.status) {
      ElMessage.success('设置成功')
      eventbus.$emit('refreshUserProfile')
    }
  } catch (error) {
    console.log(error)
  }
}
</script>

<style scoped lang="scss"></style>

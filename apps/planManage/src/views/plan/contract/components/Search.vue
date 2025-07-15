<template>
  <div
    class="flex h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) px-[12px] select-none"
  >
    <div class="flex items-center gap-4">
      <FormLabel
        label="型号代号"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.name"
          style="width: 160px"
          size="small"
          clearable
          placeholder="请输入型号代号"
        />
      </FormLabel>

      <FormLabel
        label="计划内容"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.name"
          style="width: 160px"
          size="small"
          clearable
          placeholder="请输入计划内容"
        />
      </FormLabel>

      <FormLabel
        label="计划状态"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <SelectV2
          v-model="searchForm.area"
          style="width: 160px"
          placeholder="请选择计划状态"
          clearable
          filterable
          :options="[
            {
              label: '待审批',
              value: '1',
            },
            {
              label: '已审批',
              value: '2',
            },
          ]"
          size="small"
        />
      </FormLabel>

      <FormLabel
        label="责任部门"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <SelectV2
          v-model="searchForm.role"
          class="!w-56"
          size="small"
          clearable
          :options="Base.deptList"
          :props="{
            label: 'deptName',
            value: 'id',
          }"
        />
      </FormLabel>
    </div>
    <div class="flex h-[50px] items-center gap-4">
      <Button size="small" class="w-[64px]" @click="() => {}">批量完成</Button>
      <Button size="small" class="w-[64px]" @click="() => {}">导入</Button>
    </div>
  </div>
  <UserSelect
    v-model:visible="showUserSelect"
    :height="500"
    class="w-0"
    :options="Base.userSelect"
    :is-mobile="false"
    :model-value="userId"
    :show-confirm="true"
    @confirm="handleLeaderConfirm"
  />

  <UserSelect
    v-model:visible="showLeaderSelect"
    :height="500"
    class="w-0"
    :options="Base.userSelect"
    :is-mobile="false"
    :model-value="leaderId"
    :show-confirm="true"
    @confirm="handleLeaderConfirm"
  />
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  Checkbox,
  ConfirmDialog,
  CustomFormItem,
  DatePicker,
  FormLabel,
  Input,
  SelectV2,
  Tag,
  TreeSelect,
  UserSelect,
} from '@monorepo/ui'

import { getTagUserList } from '@/hooks'
import { useBaseStore } from '@/store/modules/baseManage'
import eventbus from '@/utils/eventbus'

const Base = useBaseStore()

const searchForm = ref<any>({
  name: '',
  code: '',
  area: '',
  status: '',
  user: '',
  leader: [],
})

const showLeaderSelect = ref(false)
const leaderId = ref([])
const userId = ref('')
const showUserSelect = ref(false)
const selectType = ref<'user' | 'leader'>('user')

const handleLeaderConfirm = (value: string) => {
  if (selectType.value === 'user') {
    searchForm.value.user = getTagUserList([value])
  } else {
    searchForm.value.leader = getTagUserList(value)
  }
  showLeaderSelect.value = false
}
const showUserSelectFun = () => {
  selectType.value = 'user'
  if (searchForm.value.user && searchForm.value.user.length > 0) {
    userId.value = searchForm.value.user[0].id
  }
  showUserSelect.value = true
}

const showLeaderSelectFun = () => {
  selectType.value = 'leader'
  if (searchForm.value.leader) {
    leaderId.value = searchForm.value.leader.map((item: any) => item.id)
  }
  showLeaderSelect.value = true
}
</script>

<style scoped lang="scss">
:deep(.picker-label) {
  .el-input__wrapper {
    background-color: var(--fill-base) !important;
  }
}

.user-select-input {
  width: 180px;
  height: 26px;
  cursor: pointer;
  border: 1px solid var(--border-dark);
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  padding: 0 6px;
  display: flex;
  align-items: center;
}
</style>

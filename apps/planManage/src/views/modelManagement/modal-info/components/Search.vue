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
        label="型号名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.name"
          style="width: 160px"
          size="small"
          clearable
          placeholder="请输入型号名称"
        />
      </FormLabel>

      <FormLabel
        label="型号类别"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <SelectV2
          v-model="searchForm.area"
          style="width: 160px"
          placeholder="请选择型号类别"
          clearable
          filterable
          :options="[
            {
              label: '宇航',
              value: '1',
            },
            {
              label: '研发',
              value: '2',
            },
          ]"
          size="small"
        />
      </FormLabel>

      <FormLabel
        label="用户"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <div
          class="user-select-input !bg-(--fill-base)"
          @click="showUserSelectFun"
        >
          <span v-if="searchForm.user">
            <Tag
              v-for="item in searchForm.user"
              :key="item.name"
              effect="plain"
              :type="item.type"
              size="small"
            >
              {{ item.name }}
            </Tag>
          </span>
          <span v-else class="text-(--text-placeholder)">请选择用户</span>
        </div>
      </FormLabel>

      <FormLabel
        label="项目经理"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <div
          class="user-select-input !bg-(--fill-base)"
          @click="showLeaderSelectFun"
        >
          <span
            v-if="searchForm.leader && searchForm.leader.length > 0"
            class="flex items-center gap-2"
          >
            <span v-for="(item, index) in searchForm.leader" :key="item.name">
              <Tag
                effect="plain"
                :type="item.type"
                size="small"
                v-if="index < 2"
              >
                {{ item.name }}
              </Tag>
              <span v-if="index === 2">
                <Tag effect="plain" type="primary" size="small">
                  +{{ searchForm.leader.length - 2 }}
                </Tag>
              </span>
            </span>
          </span>
          <span v-else class="text-(--text-placeholder)">请选择项目经理</span>
        </div>
      </FormLabel>
    </div>
    <div class="flex h-[50px] items-center gap-4">
      <Button size="small" class="w-[64px]" @click="showAddBaseInfoDialog">
        添加
      </Button>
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

  <AddBaseInfoDialog v-model:visible="isShowAddDialog" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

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

import AddBaseInfoDialog from './AddBaseInfoDialog.vue'

const Base = useBaseStore()

const searchForm = ref<any>({
  name: '',
  code: '',
  area: '',
  status: '',
  user: '',
  leader: '',
})

watch(
  [() => searchForm.value],
  () => {
    eventbus.$emit('searchModel', searchForm.value)
  },
  {
    deep: true,
  }
)

onMounted(() => {
  eventbus.$emit('searchModel', searchForm.value)
})

onBeforeUnmount(() => {
  eventbus.$off('searchModel')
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
    searchForm.value.leader = getTagUserList([value])
    // searchForm.value.leader = getTagUserList(value)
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
  // if (searchForm.value.leader) {
  //   leaderId.value = searchForm.value.leader.map((item: any) => item.id)
  // }
  if (searchForm.value.leader && searchForm.value.leader.length > 0) {
    leaderId.value = searchForm.value.leader[0].id
  }
  showLeaderSelect.value = true
}

const isShowAddDialog = ref(false)

const showAddBaseInfoDialog = () => {
  eventbus.$emit('showAddBaseInfoDialog')
}
onBeforeUnmount(() => {
  eventbus.$off('showAddBaseInfoDialog')
})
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

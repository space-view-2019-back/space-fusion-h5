<template>
  <div
    class="flex h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] select-none"
  >
    <div class="flex items-center gap-4">
      <FormLabel
        label="型号代号"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <Input
          v-model="searchForm.code"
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
          v-model="searchForm.type"
          style="width: 160px"
          placeholder="请选择型号类别"
          clearable
          filterable
          :options="[
            {
              label: '宇航',
              value: '宇航',
            },
            {
              label: '研发',
              value: '研发',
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
          class="user-select-input user relative !bg-(--fill-base)"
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

          <div
            class="cancel-icon transform-translate-y-1/2 absolute top-[50%] right-[10px] cursor-pointer"
            @click.stop="clearUser"
          >
            <svg-icon
              class="top-1 scale-[1.3]"
              icon-class="cancel"
              size="11px"
              color="#8e8e8e"
            />
          </div>
        </div>
      </FormLabel>

      <FormLabel
        label="项目经理"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px]"
      >
        <div
          class="user-select-input leader relative !bg-(--fill-base)"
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

          <div
            class="cancel-icon transform-translate-y-1/2 absolute top-[50%] right-[10px] cursor-pointer"
            @click.stop="clearLeader"
          >
            <svg-icon
              class="top-1 scale-[1.3]"
              icon-class="cancel"
              size="11px"
              color="#8e8e8e"
            />
          </div>
        </div>
      </FormLabel>
    </div>
    <div class="flex h-[50px] items-center gap-4">
      <Button
        size="small"
        class="add-btn w-[64px] !rounded-[4px]"
        @click="showAddBaseInfoDialog"
      >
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
import { getTagUserList } from '@planManage/hooks'
import { useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'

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

import AddBaseInfoDialog from './AddBaseInfoDialog.vue'

const Base = useBaseStore()

const searchForm = ref<any>({
  name: '',
  code: '',
  type: '',
  status: '',
  user: '',
  leader: '',
})

const userId = ref('')
const leaderId = ref('')
watch(
  [() => searchForm.value, () => userId.value, () => leaderId.value],
  () => {
    console.log(userId.value, leaderId.value, 'userId.value, leaderId.value')

    const data = {
      ...searchForm.value,
      useAccount: userId.value,
      projectUserId: leaderId.value,
    }

    if (searchForm.value.user) {
      delete data.user
    }
    if (searchForm.value.leader) {
      delete data.leader
    }

    eventbus.$emit('searchModel', data)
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
const showUserSelect = ref(false)
const selectType = ref<'user' | 'leader'>('user')

const handleLeaderConfirm = (value: string) => {
  if (selectType.value === 'user') {
    searchForm.value.user = getTagUserList([value]).filter(
      (item: any) => item.id
    )
    userId.value = value
  } else {
    searchForm.value.leader = getTagUserList([value]).filter(
      (item: any) => item.id
    )
    leaderId.value = value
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

const clearLeader = () => {
  searchForm.value.leader = ''
  leaderId.value = ''
}

const clearUser = () => {
  searchForm.value.user = ''
  userId.value = ''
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
  border: 1px solid var(--form-border);
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  padding: 0 6px;
  display: flex;
  align-items: center;

  &.user {
    .cancel-icon {
      display: none;
    }

    &:hover {
      .cancel-icon {
        display: block;

        &:hover {
          :deep(use) {
            fill: var(--text-primary);
          }
        }
      }
    }
  }

  &.leader {
    .cancel-icon {
      display: none;
    }

    &:hover {
      .cancel-icon {
        display: block;

        &:hover {
          :deep(use) {
            fill: var(--text-primary);
          }
        }
      }
    }
  }
}
</style>

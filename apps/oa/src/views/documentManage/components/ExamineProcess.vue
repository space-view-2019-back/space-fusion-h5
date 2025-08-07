<template>
  <div>
    <Form
      :model="form"
      :rules="rules"
      label-width="auto"
      label-position="left"
      :class="{ '!w-full': app.isMobile }"
    >
      <FormItem
        label="发起人部门"
        prop="department"
        show-type="dialog"
        :class="{ '!w-full': app.isMobile }"
      >
        <Input v-model="form.department" disabled />
      </FormItem>
    </Form>

    <div class="mb-[10px]">审批流程</div>

    <div class="max-h-[300px] overflow-y-auto p-[10px]">
      <TimeLine class="p-[10px]">
        <TimerLineItem
          v-for="(item, index) in _templateList"
          :key="index"
          :activity="item"
          :color="getColor(item.nodeStatus)"
        >
          <!-- 单人审批 -->
          <div v-if="item.handleInfos.length == 1" class="h-full">
            <div class="flex h-full items-center">
              <Avatar
                :src="item.handleInfos[0].key || item.handleInfos[0].avatar"
                :label="
                  item.handleInfos[0].nickname || item.handleInfos[0].label
                "
              />
              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">
                  {{
                    item.handleInfos[0].nickname || item.handleInfos[0].label
                  }}
                </div>
                <div class="text-[12px] text-gray-500">
                  {{ item.nodeName }}
                </div>
              </div>
            </div>
          </div>

          <!-- 多人审批 -->
          <div v-else-if="item.handleInfos.length > 1" class="h-full">
            <div>
              <!-- 表头 -->
              <div class="flex items-center">
                <div
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                  v-if="item.handleInfos.length < 5"
                >
                  <div v-for="user in item.handleInfos" :key="user.id">
                    <Avatar
                      :src="user.key || user.avatar"
                      :label="user.nickname || user.label"
                      :size="15"
                    />
                  </div>
                </div>

                <div
                  class="mr-[10px] flex h-[40px] w-[40px] flex-wrap justify-between rounded-[4px] p-[2px]"
                  v-else
                >
                  <div>
                    <Avatar
                      :src="
                        item.handleInfos[0].key || item.handleInfos[0].avatar
                      "
                      :label="
                        item.handleInfos[0].nickname ||
                        item.handleInfos[0].label
                      "
                      :size="15"
                    />
                  </div>
                  <div>
                    <Avatar
                      :src="
                        item.handleInfos[1].key || item.handleInfos[1].avatar
                      "
                      :label="
                        item.handleInfos[1].nickname ||
                        item.handleInfos[1].label
                      "
                      :size="15"
                    />
                  </div>
                  <div>
                    <Avatar
                      :src="
                        item.handleInfos[2].key || item.handleInfos[2].avatar
                      "
                      :label="
                        item.handleInfos[2].nickname ||
                        item.handleInfos[2].label
                      "
                      :size="15"
                    />
                  </div>
                  <div
                    class="flex h-[10px] w-[15px] items-center justify-center"
                  >
                    ...
                  </div>
                </div>

                <div>
                  <div class="text-(--text-regular)">
                    {{ item.handleInfos.length }}位参与人
                  </div>
                  <div class="text-[12px] text-gray-500">
                    {{ item.nodeName }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 表体 -->
            <div class="mt-[20px] flex flex-wrap gap-4 pl-[50px]">
              <div
                v-for="user in item.handleInfos"
                :key="user.id"
                class="mb-[20px] h-[40px]"
              >
                <div class="h-full items-center">
                  <Avatar
                    :src="user.key || user.avatar"
                    :label="user.nickname || user.label"
                  />
                  <div class="flex-1 text-center">
                    <div class="text-(--text-regular)">
                      {{ user.nickname || user.label }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 空审批 -->
          <div v-else-if="!item.handleInfos.length" class="h-full">
            <div class="flex h-full items-center">
              <div class="h-[40px] w-[40px] rounded-[4px] bg-gray-200"></div>
              <div class="ml-[10px] flex-1">
                <div class="text-(--text-regular)">- -</div>
                <div class="text-[12px] text-gray-500">
                  {{ item.nodeName }}
                </div>
              </div>
            </div>
          </div>
        </TimerLineItem>
      </TimeLine>
    </div>

    <!-- <div class="mb-[10px]">
      <Checkbox v-model="notice" @change="handleChangeNotice">
        通过聊天发送给当前审批人: XXX
      </Checkbox>
    </div> -->

    <div class="flex justify-end">
      <Button type="default" @click="handleCancel">取消</Button>
      <Button type="primary" @click="handleConfirm">确认</Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

import {
  Button,
  Form,
  FormItem,
  Input,
  TimeLine,
  TimerLineItem,
} from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import { useAppStore, useUserStore } from '@/store'
import { ProcessNodeColorMap } from '@/views/documentManage/enum'

const props = withDefaults(
  defineProps<{
    templateList: any[]
    visible: boolean
    hideType?: number | undefined | string | boolean
  }>(),
  {
    templateList: () => [],
    visible: false,
    hideType: 0,
  }
)

const app = useAppStore()

const _templateList = computed(() => {
  if (props.hideType) {
    return props.templateList.filter(
      (item) => item.handleInfos.length && item.nodeType != props.hideType
    )
  }

  return props.templateList.filter((item) => item.handleInfos.length)
})

const emit = defineEmits(['cancel', 'confirm', 'changeNotice'])

const User = useUserStore()

const form = ref({
  department: '',
})

const notice = ref(false)

watch(
  () => props.visible,
  (newVal) => {
    console.log(props.templateList, 'props.templateList')
    if (props.templateList.length) {
      form.value.department = User.userInfo?.department || ''
    }
  },
  {
    immediate: true,
  }
)

const getColor = (nodeStatus: number) => {
  return ProcessNodeColorMap[nodeStatus as keyof typeof ProcessNodeColorMap]
}

const handleChangeNotice = (val: boolean) => {
  emit('changeNotice', val)
}

const rules = ref({
  department: [{ required: true, message: '请选择部门' }],
})

const handleCancel = () => {
  emit('cancel')
}

const handleConfirm = () => {
  emit('confirm')
}
</script>

<style lang="scss" scoped>
:deep(.el-timeline-item__wrapper) {
  .el-timeline-item__content {
    // height: 48px;
  }
}
</style>

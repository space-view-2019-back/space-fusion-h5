<template>
  <div>
    <Form
      :model="form"
      :rules="rules"
      label-width="auto"
      label-position="left"
      :class="{ 'full-width': isMobile }"
      v-if="showFrom"
    >
      <FormItem
        label="发起人部门"
        prop="department"
        show-type="dialog"
        :class="{ 'full-width': isMobile }"
      >
        <Input v-model="form.department" disabled />
      </FormItem>
    </Form>

    <div class="approval-title font-bold">审批流程</div>

    <div class="timeline-container">
      <TimeLine class="timeline-padding">
        <TimerLineItem
          v-for="(item, index) in _templateList"
          :key="index"
          :activity="item"
          :color="getColor(item.nodeStatus)"
        >
          <!-- 单人审批 -->
          <div v-if="item.handleInfos.length == 1" class="full-height">
            <div class="user-row">
              <Avatar
                :src="item.handleInfos[0].key || item.handleInfos[0].avatar"
                :label="
                  item.handleInfos[0].nickname || item.handleInfos[0].label
                "
              />
              <div class="user-info">
                <div class="user-name">
                  {{
                    item.handleInfos[0].nickname || item.handleInfos[0].label
                  }}
                </div>
                <div class="node-name">
                  {{ item.nodeName }}
                </div>
              </div>
            </div>
          </div>

          <!-- 多人审批 -->
          <div v-else-if="item.handleInfos.length > 1" class="full-height">
            <div>
              <!-- 表头 -->
              <div class="user-row">
                <div
                  class="users-avatar-container"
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

                <div class="users-avatar-container" v-else>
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
                  <div class="more-indicator">...</div>
                </div>

                <div>
                  <div class="user-name">
                    {{ item.handleInfos.length }}位参与人
                  </div>
                  <div class="node-name">
                    {{ item.nodeName }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 表体 -->
            <div class="users-list">
              <div
                v-for="user in item.handleInfos"
                :key="user.id"
                class="user-list-item"
              >
                <div class="full-height-items-center">
                  <Avatar
                    :src="user.key || user.avatar"
                    :label="user.nickname || user.label"
                  />
                  <div class="user-name-container">
                    <div class="user-name">
                      {{ user.nickname || user.label }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 空审批 -->
          <div v-else-if="!item.handleInfos.length" class="full-height">
            <div class="user-row">
              <div class="empty-avatar"></div>
              <div class="user-info">
                <div class="user-name">- -</div>
                <div class="node-name">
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

    <div class="button-container" v-if="showBtn">
      <Button type="default" size="small" @click="handleCancel">取消</Button>
      <Button type="primary" size="small" @click="handleConfirm">确认</Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

import {
  ProcessNodeColorMap,
  ProcessStatus,
} from '../../../../apps/oa/src/views/documentManage/enum/index'
import Button from '../Button/index.vue'
import FormItem from '../Form/FormItem.vue'
import Form from '../Form/index.vue'
import Input from '../Input/index.vue'
import TimeLine from '../TimeLine/index.vue'
import TimerLineItem from '../TimeLine/TimerLineItem.vue'
import Avatar from './Avatar.vue'

const props = withDefaults(
  defineProps<{
    templateList: any[]
    visible: boolean
    hideType?: number | undefined | string | boolean
    isMobile: boolean
    User: any
    showFrom?: boolean
    showBtn?: boolean
  }>(),
  {
    templateList: () => [],
    visible: false,
    hideType: 0,
    isMobile: false,
    showFrom: true,
    User: () => ({
      userInfo: {},
    }),
    showBtn: true,
  }
)

const _templateList = computed(() => {
  if (props.hideType) {
    return props.templateList.filter(
      (item) => item.handleInfos.length && item.nodeType != props.hideType
    )
  }

  return props.templateList.filter((item) => item.handleInfos.length)
})

const emit = defineEmits(['cancel', 'confirm'])

const form = ref({
  department: '',
})

watch(
  () => props.visible,
  () => {
    if (props.templateList.length) {
      form.value.department = props.User.userInfo?.department || ''
    }
  },
  {
    immediate: true,
  }
)

const rules = ref({
  department: [{ required: true, message: '请选择部门' }],
})

const handleCancel = () => {
  emit('cancel')
}

const handleConfirm = () => {
  emit('confirm')
}

const getColor = (nodeStatus: number) => {
  return ProcessNodeColorMap[nodeStatus as keyof typeof ProcessNodeColorMap]
}
</script>

<style lang="scss" scoped>
:deep(.el-timeline-item__wrapper) {
  .el-timeline-item__content {
    // height: 48px;
  }
}

.full-width {
  width: 100% !important;
}

.approval-title {
  margin-top: 20px;
  margin-bottom: 10px;
}

.timeline-container {
  max-height: 300px;
  overflow-y: auto;
  padding: 10px;
}

.timeline-padding {
  padding: 10px;
}

.full-height {
  height: 100%;
}

.user-row {
  display: flex;
  height: 100%;
  align-items: center;
}

.user-info {
  margin-left: 10px;
  flex: 1;
}

.user-name {
  color: var(--text-regular);
}

.node-name {
  font-size: 12px;
  color: #6b7280; /* gray-500 */
}

.users-avatar-container {
  margin-right: 10px;
  display: flex;
  height: 40px;
  width: 40px;
  flex-wrap: wrap;
  justify-content: space-between;
  border-radius: 4px;
  padding: 2px;
}

.more-indicator {
  display: flex;
  height: 10px;
  width: 15px;
  align-items: center;
  justify-content: center;
}

.users-list {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding-left: 50px;
}

.user-list-item {
  margin-bottom: 20px;
  height: 40px;
}

.full-height-items-center {
  height: 100%;
  align-items: center;
}

.user-name-container {
  flex: 1;
  text-align: center;
}

.empty-avatar {
  height: 40px;
  width: 40px;
  border-radius: 4px;
  background-color: #e5e7eb; /* gray-200 */
}

.button-container {
  display: flex;
  justify-content: flex-end;
}
</style>

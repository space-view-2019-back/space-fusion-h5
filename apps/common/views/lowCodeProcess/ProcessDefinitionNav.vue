<template>
  <div class="process-definition-nav">
    <SelectV2
      v-model="processDefinitionId"
      :options="lowCode.processDefinitionList"
      :props="{
        value: 'id',
        label: 'versionName',
      }"
      :item-height="62"
      style="width: 260px"
      @change="handleChange"
    >
      <template #label="{ item }">
        <div class="option-item-label">
          <div>{{ item.label }}</div>
          <Tag
            effect="plain"
            v-if="isFirstPublishedId === item.value"
            type="success"
          >
            启用中
          </Tag>
          <Tag effect="plain" v-else-if="isDesigning" type="warning">
            设计中
          </Tag>
          <Tag effect="plain" v-else type="info">历史</Tag>
        </div>
      </template>

      <template #default="{ item }">
        <div class="option-item-name">
          <div>{{ item.versionName }}</div>
          <Tag
            effect="plain"
            v-if="isFirstPublishedId === item.id"
            type="success"
          >
            启用中
          </Tag>
          <Tag effect="plain" v-else-if="!item.published" type="warning">
            设计中
          </Tag>
          <Tag effect="plain" v-else type="info">历史</Tag>
        </div>
        <div class="option-item-info">
          <div>{{ lowCode.userNicknameMap[item.updateBy] }}</div>
          <div>{{ item.updateAt }}</div>
          <div>{{ item.published ? '发布' : '保存' }}</div>
        </div>
      </template>
    </SelectV2>
    <div v-if="updateAt" class="update-at">
      <el-icon><CircleCheck /></el-icon>
      {{ updateAt }} 已保存
    </div>
    <Button
      style="margin-left: auto"
      type="primary"
      @click="handlePublish"
      :loading="publishLoading"
    >
      发布
    </Button>
  </div>
</template>
<script setup lang="ts">
import { CircleCheck } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import { computed, ref, watch } from 'vue'

import { ElMessage, ElNotification } from 'element-plus'

import { Button, SelectV2, Tag } from '@monorepo/ui'

import { publishProcessVersionApi } from '../../api/code-wave-process/process'
import { useLowCode } from '../../store'
import eventbus from '../../utils/eventbus'
import { ProcessTypeEnum } from '../LowCodeView/config'

const lowCode = useLowCode()
const processDefinitionId = ref<string>('')

const processDefinition = computed(() => lowCode.processDefinition)

const emit = defineEmits(['getProcessDefinitionList'])

const updateAt = ref('')
const isDesigning = computed(() => !lowCode.processDefinition?.published)
const isFirstPublishedId = computed(() => {
  return lowCode.processDefinitionList.find((i: any) => i.published)?.id
})

watch(
  () => lowCode.processDefinitionList,
  (newVal) => {
    console.log('newVal', newVal)
    if (newVal.length > 0) {
      processDefinitionId.value = newVal[0].id
      updateAt.value = dayjs(newVal[0].updateAt).format('HH:mm:ss')
      handleChange(processDefinitionId.value, false)
    } else {
      processDefinitionId.value = ''
      updateAt.value = ''
      lowCode.setProcessDefinition(null)
    }
  }
)
const handleChange = (value: string, initDragAndZoom: boolean = true) => {
  const processDefinition = lowCode.processDefinitionList.find(
    (i: any) => i.id === value
  )
  if (!processDefinition) return
  const cloneProcessDefinition = cloneDeep(processDefinition)
  cloneProcessDefinition.processJson = JSON.parse(
    cloneProcessDefinition.processJson
  )

  lowCode.setProcessDefinition(cloneProcessDefinition)
  initDragAndZoom && eventbus.$emit('initDragAndZoom')
}

const errorList = ref<any[]>([])
const deepCheck = (data: any) => {
  if (!data) {
    return
  }

  if (data.type == ProcessTypeEnum.START) {
    // 允许无流程
    // if (data.childNode) {
    //   return deepCheck(data.childNode)
    // } else {
    //   errorList.value.push('开始节点不能没有子节点')
    // }
  }

  if (
    data.type == ProcessTypeEnum.APPROVER ||
    data.type == ProcessTypeEnum.NOTIFIER
  ) {
    if (data.properties) {
      if (data.properties.commonApprover == ProcessTypeEnum.SELF) {
        if (data.childNode) {
          return deepCheck(data.childNode)
        }
        return
      }

      // 必须是数组
      if (
        !Array.isArray(data.properties?.userList) &&
        !Array.isArray(data.properties?.roleList)
      ) {
        errorList.value.push(`${data.name} 的审批人不能为空`)
      } else if (
        // 必须有值
        !data.properties.userList?.length &&
        !data.properties.roleList?.length
      ) {
        errorList.value.push(`${data.name} 的审批人不能为空`)
      }
    }
    if (data.childNode) {
      return deepCheck(data.childNode)
    }
  }

  if (data.type == ProcessTypeEnum.ROUTE) {
    if (!data.conditionNodes.length) {
      errorList.value.push(`${data.name} 的条件不能为空`)
    }

    data.conditionNodes.forEach((item: any) => {
      if (!item.isdefault) {
        if (!item.properties.conditions.length) {
          errorList.value.push(`${item.name} 条件不能为空`)
        }
        if (!item.childNode) {
          errorList.value.push(`${item.name} 条件不能没有子节点`)
        }
      }

      if (item.childNode) {
        deepCheck(item.childNode)
      }
    })

    if (data.childNode) {
      return deepCheck(data.childNode)
    }
  }
}

const publishLoading = ref(false)
const handlePublish = async () => {
  try {
    errorList.value = []
    console.log(
      processDefinition.value.processJson,
      'processDefinition.value.processJson'
    )

    deepCheck(processDefinition.value.processJson)

    if (errorList.value.length) {
      ElNotification.warning({
        title: '发布失败',
        message: errorList.value
          .map((item, index) => `<div>${index + 1}： ${item}</div>`)
          .join(''),
        position: 'top-left',
        dangerouslyUseHTMLString: true,
      })
      return
    }
  } catch (error) {
    console.log(error)
  }

  publishLoading.value = true
  try {
    const { status } = await publishProcessVersionApi(
      lowCode.processDefinition.id
    )
    if (status) {
      ElMessage.success('发布成功')
      emit('getProcessDefinitionList')
    }
  } finally {
    publishLoading.value = false
  }
}
</script>
<style lang="scss" scoped>
.process-definition-nav {
  display: flex;
  align-items: center;
  padding: 0 16px;
  height: 48px;
  background-color: var(--fill-dark);
  border-radius: 8px;
  .option-item-label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .option-item-name {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 24px;
    margin-top: 8px;
  }
  .option-item-info {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--text-regular);
    height: 24px;
  }
  .update-at {
    display: flex;
    align-items: center;
    gap: 4px;
    color: var(--text-placeholder);
    margin-left: 16px;
  }
}
</style>

<style lang="scss">
.error-confirm-dialog {
  pointer-events: none;
}
</style>

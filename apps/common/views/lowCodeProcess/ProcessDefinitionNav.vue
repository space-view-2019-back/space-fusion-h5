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
    <!-- <Button
      style="margin-left: auto"
      type="success"
      @click="handleSave"
      :loading="saveLoading"
    >
      保存
    </Button> -->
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

import { ElMessage } from 'element-plus'

import { Button, SelectV2, Tag } from '../../../../packages/ui'
import { publishProcessVersionApi } from '../../api/code-wave-process/process'
import { useLowCode } from '../../store'

const lowCode = useLowCode()
const processDefinitionId = ref<string>('')

const emit = defineEmits(['getProcessDefinitionList'])

const updateAt = ref('')
const isDesigning = computed(() => !lowCode.processDefinition?.published)
const isLatest = computed(() => lowCode.processDefinition?.isLatest)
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
      handleChange(processDefinitionId.value)
    } else {
      processDefinitionId.value = ''
      updateAt.value = ''
      lowCode.setProcessDefinition(null)
    }
  }
)
const handleChange = (value: string) => {
  const processDefinition = lowCode.processDefinitionList.find(
    (i: any) => i.id === value
  )
  if (!processDefinition) return
  const cloneProcessDefinition = cloneDeep(processDefinition)
  cloneProcessDefinition.processJson = JSON.parse(
    cloneProcessDefinition.processJson
  )

  console.log(cloneProcessDefinition, '--cloneProcessDefinition--')

  lowCode.setProcessDefinition(cloneProcessDefinition)
}

const publishLoading = ref(false)
const handlePublish = async () => {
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

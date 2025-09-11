<template>
  <div
    class="room-management-search-form flex w-full flex-wrap items-center px-4"
    :class="{
      'h-16': !isMobile,
      'gap-2 py-2': isMobile,
    }"
    v-auto-animate
  >
    <div
      class="flex flex-wrap items-center"
      :class="{ 'gap-2': appStore.isMobile }"
      v-if="!isExpand"
    >
      <Input
        v-model="form.name"
        :class="{
          'w-full': isMobile,
          'mr-[12px] !w-[280px]': !isMobile,
        }"
        clearable
      >
        <template #prepend>记录名称</template>
      </Input>
      <FormLabel label="录制时间" v-if="!isMobile">
        <!-- 桌面端：使用日期范围选择器 -->
        <DatePicker
          v-model="form.date"
          type="daterange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          :style="{ width: '300px' }"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          clearable
        />
      </FormLabel>
      <!-- 移动端：拆分成两个独立的日期选择器 -->
      <FormLabel
        v-if="appStore.isMobile"
        label="开始时间"
        pickerLabelClass="w-full"
      >
        <DatePicker
          v-model="startDate"
          type="date"
          placeholder="开始时间"
          :style="{ width: '100%' }"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          clearable
        />
      </FormLabel>
      <FormLabel
        v-if="appStore.isMobile"
        label="结束时间"
        pickerLabelClass="w-full"
      >
        <DatePicker
          v-model="endDate"
          type="date"
          placeholder="结束时间"
          class="!w-full"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          clearable
        />
      </FormLabel>
    </div>
    <div
      class="mr-[20px] flex items-center justify-center"
      v-if="appStore.isMobile"
      @click="isExpand = !isExpand"
    >
      <Button
        :type="isExpand ? '' : 'success'"
        :size="appStore.isMobile ? 'small' : undefined"
        :icon="Search"
      >
        记录筛选
      </Button>
    </div>

    <Button
      class="ml-auto"
      @click="handleRecording"
      :size="appStore.isMobile ? 'small' : undefined"
    >
      实时记录
    </Button>
    <Button
      @click="handleUploadClick"
      :size="appStore.isMobile ? 'small' : undefined"
    >
      上传音频
    </Button>
    <input
      ref="fileInputRef"
      type="file"
      accept="audio/*,video/mp4"
      class="hidden"
      @change="handleFileChange"
    />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'

import { computed, onBeforeMount, PropType, ref } from 'vue'

import { ElLoading, ElMessage } from 'element-plus'

import { Button, DatePicker, FormLabel, Input } from '@monorepo/ui'

import { addRemoteFileApi } from '@oa/api/space-cloud-office-platform/aiMeeting'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

const appStore = useAppStore()
const props = defineProps({
  searchForm: {
    type: Object as PropType<{
      name: string
      date: string[]
    }>,
    default: () => ({
      name: '',
      date: [],
    }),
  },
})
const isMobile = computed(() => appStore.isMobile)

const isExpand = ref(false)
onBeforeMount(() => {
  if (appStore.isMobile) {
    isExpand.value = true
  }
})

const emit = defineEmits(['update:searchForm'])

const form = computed({
  get() {
    return props.searchForm
  },
  set(val) {
    emit('update:searchForm', val)
  },
})

// 移动端开始时间计算属性
const startDate = computed({
  get() {
    return form.value.date?.[0] || ''
  },
  set(val) {
    const newDate = [...(form.value.date || [])]
    newDate[0] = val
    form.value = {
      ...form.value,
      date: newDate,
    }
  },
})

// 移动端结束时间计算属性
const endDate = computed({
  get() {
    return form.value.date?.[1] || ''
  },
  set(val) {
    const newDate = [...(form.value.date || [])]
    newDate[1] = val
    form.value = {
      ...form.value,
      date: newDate,
    }
  },
})

const fileInputRef = ref<HTMLInputElement | null>(null)

const handleRecording = () => {
  eventbus.$emit('openRecordingDialog')
}

const handleUploadClick = () => {
  fileInputRef.value?.click()
}

const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files || target.files.length === 0) return

  const file = target.files[0]
  if (!file.type.startsWith('audio/') && file.type !== 'video/mp4') {
    ElMessage.error('请上传音频文件或MP4文件')
    return
  }

  const loadingInstance = ElLoading.service({
    text: '正在上传文件...',
    background: 'rgba(0, 0, 0, 0.7)',
  })

  try {
    // 使用appStore中的systemId
    const systemId = appStore.systemId || 'default'
    console.log('file', file)
    const res: any = await addRemoteFileApi(systemId, file)
    if (res.status) {
      ElMessage.success('文件上传成功')
      // 刷新列表或执行其他后续操作
      eventbus.$emit('refreshAudioList')
    }
  } catch (error) {
    console.error('上传失败:', error)
  } finally {
    loadingInstance.close()
    // 清空文件输入框，以便重新选择同一文件
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
    }
  }
}
</script>

<style lang="scss" scoped>
.room-management-search-form {
  border-right: 1px solid var(--border-dark);
  border-left: 1px solid var(--border-dark);
}

.hidden {
  display: none;
}
</style>

<template>
  <div
    class="room-management-search-form flex w-full flex-wrap items-center px-4"
    :class="{
      'h-16': !isMobile,
    }"
  >
    <div class="flex w-full flex-wrap items-center">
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

      <FormLabel label="录制时间">
        <DatePicker
          v-model="form.date"
          type="daterange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="mr-[32px] w-[220px]"
          style="width: 300px"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          clearable
        />
      </FormLabel>
      <Button class="ml-auto" @click="handleRecording">实时记录</Button>
      <Button @click="handleUploadClick">上传音频</Button>
      <input
        ref="fileInputRef"
        type="file"
        accept="audio/*"
        class="hidden"
        @change="handleFileChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeMount, PropType, ref, shallowRef } from 'vue'

import { ElLoading, ElMessage } from 'element-plus'

import { Button, DatePicker, FormLabel, Input } from '@monorepo/ui'

import { addRemoteFileApi } from '@/api/oa-official-manage/aiMeeting'
import { useAppStore } from '@/store'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

const appStore = useAppStore()
const userStore = useUserStore()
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

const emit = defineEmits(['update:searchForm'])

const form = computed({
  get() {
    return props.searchForm
  },
  set(val) {
    emit('update:searchForm', val)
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
  if (!file.type.startsWith('audio/')) {
    ElMessage.error('请上传音频文件')
    return
  }

  const loadingInstance = ElLoading.service({
    text: '正在上传音频文件...',
    background: 'rgba(0, 0, 0, 0.7)',
  })

  try {
    // 使用appStore中的systemId
    const systemId = appStore.systemId || 'default'
    console.log('file', file)
    const res: any = await addRemoteFileApi(systemId, file)
    if (res.status) {
      ElMessage.success('音频上传成功')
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

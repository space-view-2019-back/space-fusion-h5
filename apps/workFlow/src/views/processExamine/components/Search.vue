<template>
  <div class="search-bar-container">
    <el-form ref="ruleFormRef" :model="queryParams" :inline="true">
      <el-form-item label="型号">
        <el-cascader
          v-model="queryParams.styleId"
          :options="modelOptions"
          :show-all-levels="false"
        />
      </el-form-item>

      <el-form-item label="时间范围">
        <el-date-picker
          v-model="queryParams.time"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
        />
      </el-form-item>
    </el-form>

    <div class="ml-auto">
      <el-input
        v-model.lazy="queryParams.name"
        :suffix-icon="Search"
        placeholder="搜索节点名称"
        clearable
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'

import { computed, nextTick, onMounted, reactive, watch } from 'vue'

import { modeListApi } from '@/api/work'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import Bus from '@/utils/eventbus'

const props = defineProps({
  currentMenu: {
    type: String,
    default: '',
  },
})

const workFlowStore = useWorkFlowStore()
const modelOptions = computed(() => workFlowStore.styleList)
const queryParams = reactive({
  styleId: [],
  name: '',
  time: [],
})

watch([() => props.currentMenu], () => {
  nextTick(() => {
    queryParams.styleId = []
    queryParams.name = ''
    queryParams.time = []
  })
})

/**
 * 获取型号级联
 */
async function getModelCascader() {
  const { status, info } = await modeListApi()
  if (status) {
    workFlowStore.setStyleList(info)
  }
}

watch(
  [() => queryParams],
  () => {
    const query = {
      ...queryParams,
      styleId: '',
      startTime: '',
      endTime: '',
      time: '',
    }

    if (queryParams.styleId) {
      query.styleId = queryParams.styleId[queryParams.styleId.length - 1]
    }
    if (queryParams.time && queryParams.time.length) {
      query.startTime = queryParams.time[0]
      query.endTime = queryParams.time[1]
      query.time = ''
    }
    Bus.$emit('changeParams', query)
  },
  {
    deep: true,
  }
)

onMounted(async () => {
  await getModelCascader()
})
</script>

<style scoped lang="scss">
.search-bar-container {
  display: flex;
  justify-content: space-between;
  padding: 16px 10px 0;
  border-bottom: 1px solid var(--fill-darker);
}
</style>

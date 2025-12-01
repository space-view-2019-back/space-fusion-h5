<template>
  <div class="export-instruction-container">
    <el-dialog v-model="visible" destroy-on-close title="导出指令" width="45%">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="导出格式" prop="format">
          <el-select v-model="form.format" size="small" placeholder="请选择">
            <el-option label="Excel 表格" value="excel" />
          </el-select>
        </el-form-item>
        <el-form-item label="导出分组" prop="groupIdList">
          <el-select
            v-model="form.groupIdList"
            size="small"
            multiple
            placeholder="请选择"
            filterable
          >
            <el-option
              v-for="item in groupList"
              :key="item.id"
              :label="item.groupInfo"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="导出配置" prop="checkedList">
          <el-checkbox-group v-model="form.checkedList">
            <el-checkbox
              v-for="item in configList"
              :key="item.label"
              :label="item.label"
            >
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button size="small" @click="visible = false">取 消</el-button>
          <el-button
            type="primary"
            size="small"
            :loading="loading"
            @click="handleExport"
          >
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch,
} from 'vue'

import type { FormInstance, FormRules } from 'element-plus'

import { useAppStore, useInstructionManagementStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi, instructionGroupApi } from '@/utils/generatedRequest'

import type { InstructionGroup } from '../types'

const appStore = useAppStore()
const satelliteId = computed(() => appStore.satellite?.id)
const instructionManagementStore = useInstructionManagementStore()
const formRef = ref<FormInstance>()
const visible = ref(false)
const loading = ref(false)

const groupList = computed(() => instructionManagementStore.groupList)

const form = reactive({
  format: 'excel',
  groupIdList: [] as string[],
  checkedList: [] as string[],
})

const configList = [
  { label: 'satelliteName', name: '所属卫星' },
  { label: 'groupInfo', name: '指令分组' },
  { label: 'code', name: '指令代号' },
  { label: 'fileCode', name: '星上代号' },
  { label: 'typeDesc', name: '指令类型' },
  { label: 'name', name: '指令名称' },
  { label: 'content', name: '指令数据' },
  { label: 'statusDesc', name: '指令状态' },
]

const rules = reactive<FormRules>({
  format: [{ required: true, message: '请选择导出格式', trigger: 'change' }],
  groupIdList: [
    { required: true, message: '请选择指令分组', trigger: 'change' },
  ],
  checkedList: [
    {
      type: 'array',
      required: true,
      message: '请至少选择一个',
      trigger: 'change',
    },
  ],
})

/**
 * 处理导出
 */
const handleExport = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    const excelCfgList = getExcelCfgList()
    const reqUrl = '/sat-basic/instruction/getList'
    const reqParams = JSON.stringify({
      groupIdList: form.groupIdList,
      showDetail: true,
    })
    const fileName = `指令导出_${
      new Date()
        .toISOString()
        .replace(/[-:]/g, '')
        .replace('T', '_')
        .split('.')[0]
    }`

    loading.value = true
    try {
      // const response = await instructionApi.exportExcel(
      //   excelCfgList,
      //   reqUrl,
      //   reqParams,
      //   fileName
      // )
      // if (response.data) {
      //   // 导出 Excel 文件
      //   exportExcel(response.data, response)
      //   visible.value = false
      //   // 重置表单
      //   form.format = 'excel'
      //   form.groupIdList = []
      //   form.checkedList = []
      //   nextTick(() => {
      //     formRef.value?.clearValidate()
      //   })
      // }
    } catch (error) {
      console.error('导出失败:', error)
    } finally {
      loading.value = false
    }
  })
}

/**
 * 获取 Excel 配置
 */
const getExcelCfgList = () => {
  const excelCfgList: any[] = []
  if (form.format === 'excel') {
    configList.forEach((e) => {
      if (form.checkedList.includes(e.label)) {
        excelCfgList.push({
          name: e.name,
          fieldList: [e.label],
          joinType: 'EMPTY',
        })
      }
    })
  }
  return excelCfgList
}

/**
 * 导出 Excel（简单实现，实际项目中可能需要更复杂的处理）
 */
const exportExcel = (data: any, response: any) => {
  // 创建 Blob 对象
  const blob = new Blob([data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  // 创建下载链接
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  // 从响应头获取文件名，或使用默认文件名
  const contentDisposition = response.headers['content-disposition']
  let filename = '指令导出.xlsx'
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(
      /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
    )
    if (filenameMatch && filenameMatch[1]) {
      filename = filenameMatch[1].replace(/['"]/g, '')
    }
  }
  link.download = decodeURIComponent(filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

/**
 * 打开导出对话框
 */
const handleExportInstruction = () => {
  visible.value = true
}

// 监听卫星变化
watch(
  satelliteId,
  () => {
    if (satelliteId.value) {
      form.groupIdList = []
      nextTick(() => {
        formRef.value?.clearValidate()
      })
    }
  },
  { immediate: true }
)

onMounted(() => {
  eventbus.$on('exportInstruction', handleExportInstruction)
})

onUnmounted(() => {
  eventbus.$off('exportInstruction')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  .el-dialog__body {
    padding: 10px 20px;
  }

  .el-select {
    width: 40%;

    .el-input {
      width: 100%;
    }
  }

  .el-input {
    width: 70%;
  }
}
</style>

<template>
  <div class="model-subsystem-device-management">
    <SearchBar />
    <DeviceTable
      :model-list="modelList"
      :subsystem-list="subsystemList"
      :device-list="deviceList"
      :model-subsystem-list="modelSubsystemList"
    />
    <DeviceDialog
      :model-list="modelList"
      :subsystem-list="subsystemList"
      :device-list="deviceList"
      :model-subsystem-list="modelSubsystemList"
    />
    <BatchImportModelSubsystemDeviceDialog />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { getAllModelListApi } from '@/api/wave/mode'
import { getModelSubsystemByModelIdApi } from '@/api/wave/modelSubsystem'
import { getAllDeviceListApi } from '@/api/wave/satelliteDevice'
import { getAllSubsystemListApi } from '@/api/wave/satelliteSubsystem'

import DeviceDialog from './components/DeviceDialog.vue'
import DeviceTable from './components/DeviceTable.vue'
import SearchBar from './components/SearchBar.vue'
import BatchImportModelSubsystemDeviceDialog from './components/BatchImportModelSubsystemDeviceDialog.vue'

/**
 * 型号列表
 */
const modelList = ref<any[]>([])
const modelLoading = ref(false)
const loadModelList = async () => {
  if (modelList.value.length > 0) return
  modelLoading.value = true
  try {
    const { status, info } = await getAllModelListApi()
    if (status) {
      modelList.value = (info || []).map((item: any) => ({
        label: item.modelName,
        value: item.id,
      }))
    }
  } finally {
    modelLoading.value = false
  }
}

/**
 * 分系统列表
 */
const subsystemList = ref<any[]>([])
const subsystemLoading = ref(false)
const loadSubsystemList = async () => {
  if (subsystemList.value.length > 0) return
  subsystemLoading.value = true
  try {
    const { status, info } = await getAllSubsystemListApi()
    if (status) {
      subsystemList.value = (info || []).map((item: any) => ({
        label: item.subsystemName,
        value: item.id,
      }))
    }
  } finally {
    subsystemLoading.value = false
  }
}

/**
 * 设备列表
 */
const deviceList = ref<any[]>([])
const deviceLoading = ref(false)
const loadDeviceList = async () => {
  if (deviceList.value.length > 0) return
  deviceLoading.value = true
  try {
    const { status, info } = await getAllDeviceListApi()
    if (status) {
      deviceList.value = (info || []).map((item: any) => ({
        label: item.deviceName,
        value: item.id,
      }))
    }
  } finally {
    deviceLoading.value = false
  }
}

/**
 * 型号分系统关联列表
 */
const modelSubsystemList = ref<any[]>([])
const loadModelSubsystemList = async (modelId?: number | string) => {
  if (!modelId) {
    modelSubsystemList.value = []
    return
  }
  try {
    const { status, info } = await getModelSubsystemByModelIdApi(modelId)
    if (status) {
      modelSubsystemList.value = (info || []).map((item: any) => ({
        label: `${item.modelName || ''} - ${item.subsystemName || ''}`,
        value: item.id,
        modelId: item.modelId,
        subsystemId: item.subsystemId,
      }))
    }
  } catch {
    modelSubsystemList.value = []
  }
}

onMounted(() => {
  loadModelList()
  loadSubsystemList()
  loadDeviceList()
})
</script>

<style lang="scss" scoped>
.model-subsystem-device-management {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>

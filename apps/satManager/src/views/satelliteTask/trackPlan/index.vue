<template>
  <div class="track-plan-page">
    <SearchBar />
    <TabList />

    <!-- 升交点赤经配置对话框 -->
    <SatelliteFormationParamDialog
      title="升交点赤经配置（°）"
      :type="SaveSatelliteFormationParamDTOTypeEnum.RELATIVE_RAAN"
      event-name="openAscendingNodeDialog"
    />

    <!-- 相对纬度幅角对话框 -->
    <SatelliteFormationParamDialog
      title="相对纬度幅角（°）"
      :type="SaveSatelliteFormationParamDTOTypeEnum.RELATIVE_ARG_OF_LAT"
      event-name="openRelativePhaseDialog"
    />

    <!-- 部署参数配置对话框 -->
    <DeploymentParamsDialog />

    <!-- 备选基准星对话框 -->
    <AlternativeReferenceSatDialog />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { onMounted } from 'vue'

import { SaveSatelliteFormationParamDTOTypeEnum } from '@/api/generated/sat-space-dynamics'

import AlternativeReferenceSatDialog from './components/AlternativeReferenceSatDialog.vue'
import DeploymentParamsDialog from './components/DeploymentParamsDialog.vue'
import SatelliteFormationParamDialog from './components/SatelliteFormationParamDialog.vue'
import SearchBar from './components/SearchBar.vue'
import TabList from './components/TabList.vue'

const app = useAppStore()

onMounted(() => {
  app.getSatelliteGroup()
})
</script>

<style lang="scss" scoped>
.track-plan-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>

import { ref } from 'vue'

import { defineStore } from 'pinia'

import type { FovAttitude } from '@/views/dashboard/three/satFov'

export const useMonitorCenterStore = defineStore('monitorCenter', () => {
  // 当前选中的卫星
  const satellite = ref<any>(null)
  const setSatellite = (sat: any) => {
    satellite.value = sat
  }

  // 是否显示关键信息
  const isShowKeyInformations = ref(true)
  const setIsShowKeyInformations = (show: boolean) => {
    isShowKeyInformations.value = show
  }

  // 是否显示运控中心
  const showTransitInformation = ref(false)
  const setShowTransitInformation = (show: boolean) => {
    showTransitInformation.value = show
  }

  // 卫星选项列表
  const satelliteIds = ref<string[]>([])
  const setSatelliteIds = (ids: string[]) => {
    satelliteIds.value = ids
  }

  // 聚焦星（3D 点击拾取或恰单选自动聚焦；姿态控制台的控制对象）
  const focusedSatelliteId = ref<string | null>(null)
  const setFocusedSatellite = (id: string | null) => {
    focusedSatelliteId.value = id
  }

  /**
   * 卫星视场姿态表：satId → { yaw(侧摆°), pitch(俯仰°) }。
   * tick 内直读（O(1)，不走 eventbus——滑杆连续更新零事件风暴）；
   * TLE 整点重建渲染物后姿态在此存续，重建后首帧自动复用。
   * 符号约定见 satFov.ts：yaw+ = 轨迹右，pitch+ = 飞行前方。
   */
  const satFovAttitudes = ref<Record<string, FovAttitude>>({})
  const setSatFovAttitude = (id: string, yaw: number, pitch: number) => {
    satFovAttitudes.value[id] = { yaw, pitch }
  }
  /** 归零保留条目（回中语义） */
  const resetSatFovAttitude = (id: string) => {
    setSatFovAttitude(id, 0, 0)
  }
  /** 移除条目（卫星取消选择时清理用） */
  const clearSatFovAttitude = (id: string) => {
    const next = { ...satFovAttitudes.value }
    delete next[id]
    satFovAttitudes.value = next
  }

  return {
    satellite,
    setSatellite,
    isShowKeyInformations,
    setIsShowKeyInformations,
    showTransitInformation,
    setShowTransitInformation,
    satelliteIds,
    setSatelliteIds,
    focusedSatelliteId,
    setFocusedSatellite,
    satFovAttitudes,
    setSatFovAttitude,
    resetSatFovAttitude,
    clearSatFovAttitude,
  }
})

<template>
  <div class="address-search-bar">
    <div class="input-container">
      <el-input
        v-model="address"
        class="address-input"
        size="small"
        placeholder="点击搜索收藏点"
        clearable
        @input="handleSearch"
      >
        <template #suffix>
          <SvgIcon icon-class="search" size="20" />
        </template>
      </el-input>
    </div>

    <!-- 地点提示 -->
    <div class="tip-list">
      <template v-for="(item, index) in tips" :key="index">
        <div class="map-item" @click="changeAddress(item)">
          <el-icon><Location /></el-icon>
          <div class="map-item-text">
            <span class="map-item-info map-item-name">{{ item.name }}</span>
            <span class="map-item-last-info map-item-name">
              {{ concatLocationDetail(item) }}
            </span>
          </div>
        </div>
      </template>
    </div>

    <!-- 区域搜索diallog -->
    <!-- <RegionSelect /> -->
  </div>
</template>

<script setup lang="ts">
import { Location } from '@element-plus/icons-vue'
import axios from 'axios'
import gcoord from 'gcoord'
import { debounce } from 'lodash-es'

import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

import eventbus from '@/utils/eventbus'

// import RegionSelect from './RegionSelect.vue'

interface LocationTip {
  name: string
  location: string
  pname?: string
  cityname?: string
  adname?: string
  address?: string
}

const address = ref('')
const tips = ref<LocationTip[]>([])

// TODO: 需要从配置或环境变量中获取高德地图key
const AMAP_KEY = '6f9dffe1a45f82862fc24391071119da'

const handleSearch = debounce(async () => {
  await queryAddress()
}, 500)

const queryAddress = async () => {
  if (!address.value) {
    tips.value = []
    return
  }
  try {
    const params = {
      key: AMAP_KEY,
      keywords: address.value,
      output: 'JSON',
    }
    // TODO: 需要实现高德地图API调用
    const data: any = await axios.get(
      'https://restapi.amap.com/v3/place/text',
      { params }
    )
    const { pois = [] } = data.data
    if (!pois.length) {
      ElMessage.warning('要搜索的地址不存在')
      tips.value = []
      return
    }
    tips.value = pois.slice(0, 5)
  } catch (error) {
    console.error('地址搜索失败:', error)
    tips.value = []
  }
}

const concatLocationDetail = (location: LocationTip) => {
  const {
    pname = '未知省份',
    cityname = '未知市',
    adname = '未知区',
    address = '未知街道',
  } = location
  if (!address || !address.length) {
    return `${pname}-${cityname}-${adname}`
  }
  return `${pname}-${cityname}-${adname}-${address}`
}

/**
 * 地点搜索
 */
const changeAddress = (tip: LocationTip) => {
  tips.value = []
  address.value = ''
  // 将高德地图返回的GCJ-02加密经纬度转换为WSG84坐标系下GPS标准经纬度
  const { location } = tip
  if (!location.length) {
    ElMessage.warning('无所选位置经纬度信息！')
    return
  }
  const [longitude, latitude] = location.split(',')
  const transformLocation = gcoord.transform(
    [parseFloat(longitude), parseFloat(latitude)], // 经纬度坐标
    gcoord.GCJ02, // 当前坐标系
    gcoord.WGS84 // 目标坐标系
  )
  // TODO: 需要从父组件获取 flyTo 方法
  eventbus.$emit('flyToLocation', transformLocation[0], transformLocation[1])
}
</script>

<style lang="scss" scoped>
.address-search-bar {
  position: absolute;
  top: 24px;
  left: 44px;
  width: 390px;
  height: 42px;
  border-radius: 12px;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  z-index: 1;
  .input-container {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    padding: 0 8px;
    .el-button {
      margin-left: 6px;
      padding: 4px 6px;
      &:hover {
        background: #1c1c1c;
      }
    }
    .address-input {
      :deep(.el-input__inner) {
        color: #c7c5c5;
        font-size: 12px;
        background-color: transparent;
        border: none;
        border-radius: 12px;
      }
      .svg-icon {
        position: relative;
        top: 2px;
        width: 28px !important;
        height: 28px !important;
      }
    }
  }
  .tip-list {
    margin-left: 28px;
    margin-top: 6px;
    width: 360px;
    border-radius: 14px;
    overflow: hidden;
    color: #fff;
    background-color: #222;

    .map-item {
      display: flex;
      align-items: center;
      overflow: hidden;
      padding: 10px;
      cursor: pointer;
      &:hover {
        background-color: #333;
      }

      .el-icon {
        font-size: 18px;
        margin-right: 10px;
      }

      .map-item-text {
        flex: 1;
        overflow: hidden;
        .map-item-name {
          display: block;
          font-size: 16px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-weight: bold;
          width: 100%;
        }

        .map-item-last-info {
          font-size: 12px;
          opacity: 0.8;
          font-weight: 400;
        }
      }
    }
  }
}
</style>

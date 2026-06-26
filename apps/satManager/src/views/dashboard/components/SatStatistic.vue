<template>
  <div class="sat-statistic">
    <title-box
      iconUrl="satellite-related"
      titleCn="卫星统计"
      titleEn="Satellite statistics"
    />
    <div class="sat-statistic-content">
      <div class="carousel-chart">
        <el-carousel indicator-position="none">
          <el-carousel-item
            v-for="(item, index) in totalInfo.satelliteList"
            :key="index"
          >
            <img :src="item.avatar" />
            <div class="photo-name">{{ item.cnName }}</div>
          </el-carousel-item>
        </el-carousel>
      </div>
      <div class="sat-statistic-detail">
        <div class="time">
          <div class="time-manage item">
            <div class="title">在管卫星星时</div>
            <div class="content">{{ totalInfo.runTime0 }}</div>
          </div>
          <div class="time-total item">
            <div class="title">累积星时</div>
            <div class="content">{{ totalInfo.totalTime0 }}</div>
          </div>
        </div>
        <div class="count">
          <div class="count-orbit item">
            <div class="title">在轨运管卫星</div>
            <div class="content">{{ totalInfo.runCount }}颗</div>
          </div>
          <div class="count-total item">
            <div class="title">累计研制卫星</div>
            <div class="content">{{ totalInfo.totalCount }}颗</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import TitleBox from './TitleBox.vue'

const props = withDefaults(
  defineProps<{
    totalInfo: any
  }>(),
  {
    totalInfo: () => ({
      runCount: 0,
      runTime0: '-',
      runTime1: '-',
      satelliteList: [],
      totalCount: 0,
      totalTime0: '-',
      totalTime1: '-',
    }),
  }
)
</script>

<style lang="scss" scoped>
.sat-statistic {
  .sat-statistic-content {
    display: flex;
    align-items: center;
    width: 100%;
    height: 168px;
    .carousel-chart {
      position: relative;
      width: 88px;
      height: 92px;
      padding: 2px;
      overflow: hidden;
      background: url('@/assets/images/bigScreen/img-border.png') no-repeat 0;
      background-size: 100% 100%;

      img {
        width: 84px;
        height: 88px;
      }
      :deep(.el-carousel__arrow) {
        top: 80px !important;
      }
      :deep(.el-carousel__arrow--left) {
        left: 6px;
      }
      :deep(.el-carousel__arrow--right) {
        right: 6px;
      }
      .photo-name {
        position: absolute;
        font-size: 12px;
        width: 180px;
        top: 160px;
        text-align: center;
        color: #999;
      }
      .satellite-background {
        position: absolute;
        width: 180px;
        height: 180px;
        top: 0;
        left: 0;
        background-color: rgba($color: #18fefe, $alpha: 0.07);
        z-index: -1;
      }
      .left-top-border {
        position: absolute;
        top: 0;
        left: 0;
        width: 15px;
        height: 15px;
        border-top: 2px solid rgba($color: #fff, $alpha: 0.3);
        border-left: 2px solid rgba($color: #fff, $alpha: 0.3);
        &:before {
          content: '';
          display: block;
          width: 4px;
          height: 4px;
          background-color: #fff;
        }
      }
      .right-top-border {
        position: absolute;
        top: 0;
        right: 0;
        width: 15px;
        height: 15px;
        border-top: 2px solid rgba($color: #fff, $alpha: 0.3);
        border-right: 2px solid rgba($color: #fff, $alpha: 0.3);
      }
      .right-bottom-border {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 15px;
        height: 15px;
        border-bottom: 2px solid rgba($color: #fff, $alpha: 0.3);
        border-right: 2px solid rgba($color: #fff, $alpha: 0.3);
      }
      .left-bottom-border {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 15px;
        height: 15px;
        border-bottom: 2px solid rgba($color: #fff, $alpha: 0.3);
        border-left: 2px solid rgba($color: #fff, $alpha: 0.3);
      }
    }
    .sat-statistic-detail {
      height: 104px;
      width: 234px;
      margin-left: 24px;
      color: #fff;
      .time,
      .count {
        display: flex;
        justify-content: space-between;
        height: 40px;
      }
      .count {
        margin-top: 24px;
      }
      .time-manage::before {
        background-color: #6dffe9;
      }
      .time-total::before {
        background-color: #f57136;
      }
      .count-orbit::before {
        background-color: #81d0f5;
      }
      .count-total::before {
        background-color: #a6abb3;
      }
      .item {
        position: relative;
        padding-left: 10px;
        padding-right: 10px;
        width: 100px;
        &::before {
          position: absolute;
          content: '';
          left: 0;
          top: 4px;
          width: 8px;
          height: 8px;
        }
        .title {
          font-size: 12px;
        }
        .content {
          font-size: 16px;
          white-space: nowrap;
        }
      }
    }
  }
}
</style>

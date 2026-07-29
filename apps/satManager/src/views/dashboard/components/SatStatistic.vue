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

    // 卫星照片框：切角 + 青色角标（取代 img-border.png 位图边框）
    .carousel-chart {
      position: relative;
      width: 88px;
      height: 92px;
      padding: 2px;
      overflow: hidden;
      background: var(--hud-surface-2);
      border: 1px solid var(--hud-line);
      clip-path: polygon(
        0 0,
        100% 0,
        100% calc(100% - 10px),
        calc(100% - 10px) 100%,
        0 100%
      );

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 12px;
        height: 12px;
        border-top: 2px solid var(--hud-cyan);
        border-left: 2px solid var(--hud-cyan);
        z-index: 2;
        pointer-events: none;
      }

      img {
        width: 84px;
        height: 88px;
        display: block;
        object-fit: cover;
        transition: transform 0.4s var(--hud-ease);
      }

      &:hover img {
        transform: scale(1.06);
      }

      :deep(.el-carousel__arrow) {
        top: 80px !important;
        width: 20px;
        height: 20px;
        font-size: 10px;
        border-radius: 2px;
        background: rgba(4, 10, 18, 0.75);
        border: 1px solid var(--hud-line);
        color: var(--hud-text-mid);
        transition:
          background var(--hud-dur) var(--hud-ease),
          color var(--hud-dur) var(--hud-ease);

        &:hover {
          background: var(--hud-cyan);
          color: #03151a;
        }
      }
      :deep(.el-carousel__arrow--left) {
        left: 6px;
      }
      :deep(.el-carousel__arrow--right) {
        right: 6px;
      }

      // 卫星名：底部渐隐标签（原 top:160px 被 overflow 裁切不可见，归位到照片内）
      .photo-name {
        position: absolute;
        left: 2px;
        bottom: 2px;
        width: 84px;
        padding: 10px 0 3px;
        font-size: 10px;
        letter-spacing: 1px;
        text-align: center;
        color: var(--hud-text-hi);
        font-family: var(--hud-font-mono);
        background: linear-gradient(
          180deg,
          rgba(4, 10, 18, 0) 0%,
          rgba(4, 10, 18, 0.88) 70%
        );
        z-index: 1;
      }
    }

    .sat-statistic-detail {
      height: 104px;
      width: 234px;
      margin-left: 24px;
      color: var(--hud-text-hi);

      .time,
      .count {
        display: flex;
        justify-content: space-between;
        height: 40px;
      }
      .count {
        margin-top: 24px;
      }

      // 统计项：发光竖色条 + DIN 展示体数字
      .item {
        position: relative;
        padding-left: 10px;
        padding-right: 10px;
        width: 100px;

        &::before {
          position: absolute;
          content: '';
          left: 0;
          top: 3px;
          width: 2px;
          height: 28px;
        }

        .title {
          font-size: 11px;
          letter-spacing: 1px;
          color: var(--hud-text-low);
        }

        .content {
          font-family: var(--hud-font-display);
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.5px;
          white-space: nowrap;
          color: var(--hud-text-hi);
        }
      }

      .time-manage::before {
        background: var(--hud-cyan);
        box-shadow: 0 0 8px var(--hud-cyan);
      }
      .time-total::before {
        background: var(--hud-amber);
        box-shadow: 0 0 8px var(--hud-amber);
      }
      .count-orbit::before {
        background: var(--hud-blue);
        box-shadow: 0 0 8px var(--hud-blue);
      }
      .count-total::before {
        background: var(--hud-text-mid);
      }
    }
  }
}
</style>

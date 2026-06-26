<template>
  <div class="duty-staff">
    <div class="person-detail" v-if="caretakerUser?.id">
      <div class="photo">
        <img :src="caretakerUser?.avatar" />
      </div>
      <div class="title">值班人</div>
      <div class="information">
        <div class="information-item">
          <span>姓名</span>
          <span>{{ caretakerUser?.nickname }}</span>
        </div>
        <div class="information-item">
          <span>职位</span>
          <span>{{ caretakerUser?.position }}</span>
        </div>
        <div class="information-item">
          <span>联系方式</span>
          <span>{{ caretakerUser?.mobile }}</span>
        </div>
      </div>
    </div>
    <div v-else class="person-detail-empty">
      <div class="empty-status">
        <span class="empty-status__dot"></span>
        <span>暂无值班人</span>
      </div>
      <div class="empty-status__desc">当前过境圈次未配置值班人员</div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    caretakerUser: any
  }>(),
  {
    caretakerUser: () => ({}),
  }
)
</script>

<style lang="scss" scoped>
.duty-staff {
  height: 142px;
  width: 258px;
  overflow: auto;
  scroll-snap-type: y proximity; /* 启用垂直方向的滚动停靠 */
  color: #fff;
  font-family: 'Open Sans';
  .person-detail,
  .person-detail-empty {
    box-sizing: border-box;
    overflow: hidden;
    border: 1px solid rgba($color: #60f1ec, $alpha: 0.18);
    border-radius: 8px;
    background:
      linear-gradient(
        180deg,
        rgba($color: #60f1ec, $alpha: 0.08) 0%,
        rgba($color: #ffffff, $alpha: 0.03) 44%,
        rgba($color: #000000, $alpha: 0.12) 100%
      ),
      rgba($color: #1b1b1b, $alpha: 0.48);
    box-shadow: inset 0 0 20px rgba($color: #60f1ec, $alpha: 0.08);
  }
  .person-detail {
    height: 142px;
    margin-bottom: 16px;
    position: relative;
    scroll-snap-align: start; /* 列表项顶部对齐到滚动容器的顶部 */
    &:last-child {
      margin-bottom: 0;
    }
    .photo {
      position: absolute;
      left: 0;
      top: 0;
      width: 119px;
      height: 100%;
      overflow: hidden;
      border-radius: 7px 0 0 7px;
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
    .title {
      font-size: 16px;
      font-weight: 700;
      height: 48px;
      line-height: 48px;
      letter-spacing: 1px;
      margin-left: 127px;
      color: #fff;
    }
    .information {
      position: relative;
      width: 138px;
      height: 90px;
      margin-top: 4px;
      margin-left: 119px;
      background-color: #262626;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      align-items: stretch;
      .information-item {
        font-size: 12px;
        span {
          transform: scale(0.83);
        }
        span:first-child {
          display: inline-block;
          width: 48px;
          margin-left: 10px;
          color: #ffffff99;
        }
        span:last-child {
          font-weight: 700;
          display: inline-block;
          color: #fff;
        }
      }
    }
  }
  .person-detail-empty {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: rgba($color: #ffffff, $alpha: 0.86);
    text-align: center;
    .empty-status {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 24px;
      padding: 0 12px;
      gap: 6px;
      border: 1px solid rgba($color: #60f1ec, $alpha: 0.28);
      border-radius: 999px;
      background: rgba($color: #60f1ec, $alpha: 0.1);
      color: #e8ffff;
      font-size: 12px;
      font-weight: 500;
    }
    .empty-status__dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #60f1ec;
      box-shadow: 0 0 8px rgba($color: #60f1ec, $alpha: 0.8);
    }
    .empty-status__desc {
      color: rgba($color: #ffffff, $alpha: 0.56);
      font-size: 12px;
      line-height: 18px;
      transform: scale(0.92);
    }
  }
}
</style>

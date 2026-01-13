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
    <div v-else class="person-detail-empty">无值班人</div>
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
  .person-detail {
    height: 142px;
    margin-bottom: 16px;
    position: relative;
    overflow: hidden;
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
    text-align: center;
    line-height: 142px;
  }
}
</style>

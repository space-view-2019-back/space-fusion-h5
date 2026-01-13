<template>
  <div class="duty-staff">
    <div
      class="person-detail"
      v-for="(item, index) in dutyPersons"
      :key="index"
    >
      <div class="title">值班人</div>
      <div class="information">
        <div class="information-item">
          <span>姓名</span>
          <span>{{ item.caretakerUser.nickname }}</span>
        </div>
        <div class="information-item">
          <span>职位</span>
          <span>{{ item.caretakerUser.position }}</span>
        </div>
        <div class="information-item">
          <span>联系方式</span>
          <span>{{ item.caretakerUser.mobile }}</span>
        </div>
      </div>
      <div class="photo">
        <img :src="item.caretakerUser.avatar" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    dutyPersons: any[]
  }>(),
  {
    dutyPersons: () => [],
  }
)
</script>

<style lang="scss" scoped>
.duty-staff {
  height: 116px;
  overflow-y: auto;
  scroll-snap-type: y proximity; /* 启用垂直方向的滚动停靠 */
  color: #fff;
  font-family: 'Open Sans';
  .person-detail {
    height: 100%;
    margin-bottom: 16px;
    position: relative;
    overflow: hidden;
    scroll-snap-align: start; /* 列表项顶部对齐到滚动容器的顶部 */
    &:last-child {
      margin-bottom: 0;
    }
    .title {
      font-size: 16px;
      font-weight: 700;
      line-height: 22px;
      letter-spacing: 1px;
      margin-left: 8px;
      text-align: left;
      color: #60f1ec;
    }
    .information {
      position: relative;
      margin-left: 12px;
      width: 194px;
      height: 90px;
      margin-top: 4px;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      align-items: stretch;
      &::before {
        position: absolute;
        content: '';
        display: block;
        left: -6px;
        height: 80px;
        width: 1px;
        background: #ffffff4d;
      }
      .information-item {
        font-size: 12px;
        span:first-child {
          display: inline-block;
          width: 50px;
          margin-left: 10px;
          color: #ffffff99;
        }
        span:last-child {
          font-weight: 700;
          display: inline-block;
          margin-left: 46px;
          color: #fff;
        }
      }
    }
    .photo {
      position: absolute;
      right: 0;
      top: 2px;
      width: 100px;
      height: 112px;
      padding: 0;
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
  }
}
</style>

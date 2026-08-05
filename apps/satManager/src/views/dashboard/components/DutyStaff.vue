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
          <span>{{ item.caretakerUser.nickname || '暂无' }}</span>
        </div>
        <div class="information-item">
          <span>职位</span>
          <span>{{ item.caretakerUser.position || '暂无' }}</span>
        </div>
        <div class="information-item">
          <span>联系方式</span>
          <span>{{ item.caretakerUser.mobile || '暂无' }}</span>
        </div>
      </div>
      <div class="photo">
        <img
          v-if="item.caretakerUser.avatar"
          :src="item.caretakerUser.avatar"
        />
        <!-- 头像为空：HUD 风格剪影占位（径向辉光 + 圆环 + 人像） -->
        <svg v-else class="photo-empty" viewBox="0 0 94 96" aria-hidden="true">
          <circle cx="47" cy="48" r="30" fill="rgba(0, 229, 255, 0.06)" />
          <circle class="ring" cx="47" cy="48" r="38" />
          <circle class="figure" cx="47" cy="36" r="13" />
          <path class="figure" d="M23 96C23 70 33 60 47 60s24 10 24 36z" />
        </svg>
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
@use '../styles/hud-mixins' as m;

.duty-staff {
  height: 116px;
  overflow-y: auto;
  scroll-snap-type: y proximity; /* 启用垂直方向的滚动停靠 */
  color: var(--hud-text-hi);
  font-family: var(--hud-font-body);
  @include m.hud-scrollbar;

  // 值班人卡片：切角 + 青色辉光标签
  .person-detail {
    height: 100%;
    margin-bottom: 16px;
    position: relative;
    overflow: hidden;
    scroll-snap-align: start; /* 列表项顶部对齐到滚动容器的顶部 */
    background: var(--hud-surface-2);
    border: 1px solid var(--hud-line);
    clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);
    padding: 6px 108px 6px 10px;

    &:last-child {
      margin-bottom: 0;
    }

    .title {
      font-size: 11px;
      font-weight: 700;
      line-height: 16px;
      letter-spacing: 3px;
      text-align: left;
      color: var(--hud-cyan);
      text-shadow: 0 0 12px rgba(0, 229, 255, 0.4);
    }

    .information {
      position: relative;
      margin: 4px 0 0 2px;
      width: 194px;
      height: 80px;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      align-items: stretch;

      &::before {
        position: absolute;
        content: '';
        display: block;
        left: -6px;
        top: 4px;
        height: 70px;
        width: 1px;
        background: var(--hud-line);
      }

      .information-item {
        font-size: 12px;
        span:first-child {
          display: inline-block;
          width: 52px; /* 按最长标签「联系方式」定宽（4×12px+字距），值列对齐 */
          margin-left: 10px;
          color: var(--hud-text-low);
          letter-spacing: 1px;
          white-space: nowrap; /* 字段标题不得换行 */
        }
        span:last-child {
          font-weight: 600;
          display: inline-block;
          margin-left: 12px; /* 与字段标题收紧间距（原 46px 过远） */
          color: var(--hud-text-hi);
          font-variant-numeric: tabular-nums;
        }
      }
    }

    .photo {
      position: absolute;
      right: 6px;
      top: 6px;
      width: 94px;
      height: 96px;
      padding: 0;
      border: 1px solid var(--hud-line);
      clip-path: polygon(
        0 0,
        100% 0,
        100% calc(100% - 8px),
        calc(100% - 8px) 100%,
        0 100%
      );

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      // 头像为空占位：径向辉光 + 圆环 + 青描边人像剪影
      .photo-empty {
        display: block;
        width: 100%;
        height: 100%;
        background: radial-gradient(
          circle at 50% 46%,
          rgba(0, 229, 255, 0.12),
          rgba(0, 229, 255, 0.02) 60%,
          transparent 80%
        );

        .ring {
          fill: none;
          stroke: rgba(0, 229, 255, 0.18);
          stroke-width: 1;
        }

        .figure {
          fill: rgba(0, 229, 255, 0.16);
          stroke: rgba(0, 229, 255, 0.55);
          stroke-width: 1.5;
        }
      }
    }
  }
}
</style>

<template>
  <div class="brand">
    <div class="logo">生</div>
    <div class="brand-text">
      <div class="name">生产经营管理系统</div>
      <div class="tag">工时·预算·经费</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.brand {
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border-bottom: 1px solid #e6eaf0;
}

.logo {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2f6bff, #1d4ed8);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
  flex-shrink: 0;
}

.brand-text {
  min-width: 0;
}

.brand-text .name {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
  color: #1f2a37;
  white-space: nowrap;
}

.brand-text .tag {
  margin-top: 2px;
  font-size: 11px;
  color: #6b7280;
  white-space: nowrap;
}
</style>

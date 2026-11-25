<template>
  <div class="brand">
    <div class="logo">企</div>
    <div class="brand-text">
      <div class="name">企业经营管理系统</div>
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
  border-bottom: 1px solid var(--border-dark);
}

.logo {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    var(--el-color-primary),
    var(--el-color-primary-dark-2)
  );
  color: var(--text-white);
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
  color: var(--text-primary);
  white-space: nowrap;
}

.brand-text .tag {
  margin-top: 2px;
  font-size: 11px;
  color: var(--text-regular);
  white-space: nowrap;
}
</style>

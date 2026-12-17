<template>
  <div class="page">
    <div class="page-card">
      <div class="head">
        <div>
          <h1 class="page-title">在研项目</h1>
          <p class="muted">页面建设中，功能待补充</p>
        </div>
      </div>
    </div>

    <div class="table-area">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.table-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 16px 18px;
  flex-shrink: 0;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 650;
  color: var(--text-primary);
}

.muted {
  margin: 0;
  color: var(--text-regular);
  font-size: 12px;
}
</style>

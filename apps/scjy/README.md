# 生产经营管理系统 · 前端演示

Vue 3 + Vite + Element Plus + ECharts。无后端，数据为模拟数据。

## 启动

```bash
# 在 monorepo 根目录安装依赖后
cd apps/scjy
pnpm run dev
```

浏览器打开终端提示的本地地址（默认 `http://localhost:5180`）。

## 重点页面

- **公司经营总览** `/overview`：董事长经典蓝驾驶舱（KPI、管线转换率、收支、风险、待审、重点项目）
- **项目列表** `/projects`：项目看板，支持从总览 KPI 下钻筛选
- **项目详情** `/projects/:id`：单项目只读经营页

左侧导航树对齐现有原型菜单结构。

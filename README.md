# H5-SpaceFusion（星云融合平台前端）

基于 **pnpm + Turborepo** 的 Vue 3 Monorepo，包含星云办公、卫星管理、总览大屏、计划管理、经营运营等多个业务前端应用。

## 技术栈

Vue 3 + TypeScript · Vite 5 · Pinia · Vue Router 4 · Element Plus / PrimeVue / VXE Table · Tailwind CSS v4 · Cesium / Leaflet / Three.js

## 目录结构

```
apps/        业务应用（各自独立 dev/build，共享 apps/common 公共模块）
packages/    共享包：ui（组件库）、utils、styles、svgIcon、auth
scripts/     环境变量生成脚本（generate-env.js + env-config.js）
docs/        规格与方案文档
```

## 环境要求

- Node.js ≥ 18（当前 v24.15.0 可用）
- pnpm 10.12.1（`packageManager` 已锁定，使用 `corepack` 启用）

## 快速启动

```bash
# 1. 安装依赖（根目录执行）
pnpm i -w

# 2. 启动全部应用（predev 会自动生成 .env.development）
pnpm run dev

# 3. 仅启动单个应用
cd apps/satManager && pnpm run dev
```

`pnpm run dev` 实际并行拉起：authCenter、oa、satManager、quality、planManage、bizOps、workFlow。
启动后终端会打印各应用访问地址（形如 `http://<本机内网IP>:<端口>`）。

### 应用端口

| 端口 | 应用 | 说明 |
| --- | --- | --- |
| 5172 | authCenter | 认证中心 |
| 5173 | oa | 星云办公平台 |
| 5174 | insight | 星云总览平台 |
| 5175 | workFlow | 数字化看板 |
| 5176 | planManage | 计划管理 |
| 5177 | satManager | 星云卫星平台 |
| 5178 | quality-confirm | 质量确认平台 |
| 5179 | bizOps | 经营管理系统 |
| 5180 | aitMultipleRealTimeTelemetry | AIT 多星实时遥测 |

## 环境变量

| 文件 | 作用 |
| --- | --- |
| `.env.development` | **自动生成**，勿手改。端口/平台地址由 `scripts/env-config.js` 统一维护，`predev` 时按本机 IP 重写 |
| `.env.local` | 本地私有配置（天地图 key、Cesium Token 等），不提交 |
| `.env.production` | 生产/商密网后端地址 |

切换后端环境：修改 `scripts/env-config.js` 的 `DEFAULT_CONFIG.environment`（`LOCAL` / `WH` / `PH` / `AIT` / `AITPROD`），或直接改 `.env.development` 中的 `VITE_APP_API_URL` / `VITE_APP_WEBSOCKET_URL`。

## 常用命令

```bash
pnpm run dev          # 启动多应用开发服务
pnpm run build        # 构建（authCenter、oa）
pnpm run lint         # ESLint 检查
pnpm run format       # Prettier 格式化
pnpm run commit       # commitizen 交互式提交（Conventional Commits）
```

### API 代码生成

`satManager` / `bizOps` 支持从 OpenAPI 规范生成 TypeScript 客户端：

```bash
cd apps/satManager
pnpm run generate:api:all      # 生成 basic/telemetry/space/instruction/information
```

生成器本体是一个 Java 包，`openapi-generator-cli` 靠调用 `java` 命令驱动它。生成前本机需安装 JDK 11 及以上并保证 `java` 在 PATH 中可用，否则报 `'java' 不是内部或外部命令`。

## 开发约定

- 路径别名：`@common`（公共模块）、`@monorepo/ui|utils|styles|svgIcon|auth`（共享包）、`@oa`/`@satManager` 等（各应用 src）
- 提交规范：Conventional Commits，scope 取 `oa/insight/satManager/planManage/wfms/bizOps/ui/quality-confirm/global`
- 提交前会自动执行 lint-staged + husky 钩子

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个基于 **pnpm + Turborepo** 的 Vue 3 monorepo 项目，包含多个业务应用和共享包。

## 常用命令

```bash
# 安装依赖（在根目录）
pnpm i -w

# 运行开发服务器（多应用并行）
pnpm run dev

# 运行单个应用（切换到应用目录后）
cd apps/oa && pnpm run dev

# 构建
pnpm run build

# 代码检查
pnpm run lint

# 代码格式化
pnpm run format

# 提交代码（使用 commitizen）
pnpm run commit
```

## 项目结构

```
├── apps/                          # 业务应用目录
│   ├── authCenter/                # 认证中心 (端口: 5172)
│   ├── oa/                        # 星云办公平台 (端口: 5173)
│   ├── insight/                   # 星云总览平台 (端口: 5174)
│   ├── workFlow/                  # 数字化看板 (端口: 5175)
│   ├── planManage/                # 计划管理 (端口: 5176)
│   ├── satManager/                # 星云卫星平台 (端口: 5177)
│   ├── quality-confirm/           # 质量确认平台 (端口: 5178)
│   ├── bizOps/                    # 经营管理系统 (端口: 5179)
│   ├── common/                    # 跨应用共享模块（api, components, hooks, store 等）
│   └── ...
├── packages/                      # 共享包目录
│   ├── ui/                        # @monorepo/ui - 共享UI组件库
│   ├── utils/                     # @monorepo/utils - 共享工具函数
│   ├── styles/                    # @monorepo/styles - 共享样式
│   └── svgIcon/                   # @monorepo/svgIcon - SVG图标
└── scripts/                       # 构建脚本
    └── generate-env.js            # 环境变量生成脚本
```

## 技术栈

- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite 5
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **UI 框架**: Element Plus、PrimeVue、VXE Table
- **样式**: Tailwind CSS v4、SCSS
- **地图可视化**: Cesium、Leaflet
- **Monorepo 工具**: pnpm workspace、Turborepo

## 路径别名配置

项目使用统一的路径别名配置（定义在 `apps/common/vite-config.ts`）：

```typescript
'@monorepo/auth'    → packages/auth
'@monorepo/utils'   → packages/utils
'@monorepo/ui'      → packages/ui
'@monorepo/styles'  → packages/styles
'@monorepo/svgIcon' → packages/svgIcon
'@common'           → apps/common
'@oa'               → apps/oa/src
'@satManager'       → apps/satManager/src
// ... 其他应用类似
```

## 环境变量

- 环境变量文件: `.env.development` / `.env.production`
- 所有环境变量以 `VITE_` 前缀开头
- 运行 `pnpm run dev` 前会自动执行 `predev` 脚本生成环境配置

## 代码规范

- **提交规范**: Conventional Commits（feat/fix/docs/style/refactor/perf/test/build/ci/chore/revert）
- **提交作用域**: oa/insight/satManager/planManage/wfms/bizOps/ui/quality-confirm/global
- **代码格式化**: Prettier（单引号、无分号、2空格缩进、printWidth: 80）
- **Import 排序**: 自动排序（vue → vue-router → pinia → element-plus → @monorepo/* → @/*）

## API 代码生成

satManager 应用支持从 OpenAPI 规范生成 TypeScript API 客户端：

```bash
cd apps/satManager
pnpm run generate:api:all  # 生成所有 API
```

## 注意事项

1. 所有应用共享 `apps/common` 目录中的模块（API、组件、hooks、store 等）
2. 共享 UI 组件位于 `packages/ui/components/`，包括表单、表格、上传等常用组件
3. 使用 `unplugin-auto-import` 和 `unplugin-vue-components` 实现自动导入
4. Element Plus 组件和 Vue API（ref, reactive 等）无需手动导入
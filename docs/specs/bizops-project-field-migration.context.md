# Agent Context: bizOps 项目字段改造

## 当前任务
对接《biz-ops项目字段改造-接口改动说明.md》，改造 `apps/bizOps` 项目管理前端。

## 必读
- 规格：`docs/specs/bizops-project-field-migration.md`
- 计划：`tasks/plan.md` / `tasks/todo.md`
- 权威接口说明：用户 Downloads 中的改动说明（以仓库 spec 摘要为准）

## 核心文件
- `apps/bizOps/src/api/project.ts`
- `apps/bizOps/src/views/project/CreateProjectDialog.vue`
- `apps/bizOps/src/views/project/ProjectTable.vue`
- `apps/bizOps/src/views/project/SearchBar.vue`
- `apps/bizOps/src/views/project/ApprovalDetailDialog.vue`
- `apps/bizOps/src/views/project/h5/index.vue`
- `apps/bizOps/src/views/project/VersionListDialog.vue`

## 硬约束
- 合同模块不改
- 枚举用数字 code + `{code,label}` 表；businessType 不写死循环
- 编辑走 `/project/detail`；子表整单覆盖语义
- 禁止浏览器验证前端
- 最小改动，不无关重构

## 参考实现
- 远程上传：`apps/planManage/src/api/contract/index.ts` 的 `addRemoteFileApi` / `postFile`
- 现有详情 API 已存在于 `project.ts`，编辑回填需真正调用

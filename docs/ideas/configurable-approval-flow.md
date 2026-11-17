# 可配置审批流程（bizOps）

## Problem Statement

How Might We 让 bizOps 管理员用仿钉钉的可视化方式配置审批流，使合同/预算/回款等单据按配置自动流转，而无需每次改代码？

## Recommended Direction

采用 **仿钉钉树形设计器 + 前端 JSON 流程模型 + 本地 Mock 运行时**。

对标 AntFlow-Designer / 芋道 SIMPLE 设计器 / mldong-flow-designer-dingtalk：树形节点（发起 → 审批/抄送/条件 → 结束），不引入 BPMN 画布。配置产物是可版本化的 `ProcessDefinition` JSON；本阶段不接真实后端引擎，用 `localStorage` 模拟发布、发起、待办、审批、驳回、撤销。

目标用户：bizOps 管理员。首期交付：设计文档 + `apps/bizOps/test.html` 可交互原型（覆盖完整能力矩阵的简化实现）。

## Key Assumptions to Validate

- [ ] 管理员接受「树形配置」而非 BPMN 画布 — 用原型给业务试用 1 次确认
- [ ] JSON 模型足以映射后续 Flowable/自研引擎 — 与后端评审字段对齐
- [ ] 「全部能力」可在单页原型内用 Mock 演示 — 交互完整，非生产级引擎语义
- [ ] 现有钉钉流程可逐步迁移或并存 — 原型阶段不替换线上钉钉对接

## MVP Scope

**设计覆盖 + 原型可演示：**

- 节点：发起人、审批、抄送、条件分支、结束
- 审批人：指定人 / 角色 / 部门
- 多人模式：或签 / 会签 / 依次审批
- 条件分支（字段表达式）
- 抄送、驳回、撤销
- 流程版本发布（draft → published）
- 运行时：发起 / 待办 / 已办

## Not Doing (and Why)

- BPMN / LogicFlow 画布 — 超出首期场景，学习成本高
- 真实后端引擎与持久化 — 用户明确先前端 JSON
- 加签 / 转办 / 委派 / 超时自动通过 — 可进 V2，原型只留扩展点
- 替换现有钉钉审批线上链路 — 避免影响生产
- 低代码表单设计器深度集成 — 原型用固定业务字段模拟条件

## Open Questions

- 正式落地时引擎选型（自研 vs Flowable vs 继续钉钉映射）？
- 条件字段字典由业务模块注册，还是全局统一？
- 与现有 `process/detail`、钉钉流程 API 的兼容策略？

# Spec: 可配置审批流程（仿钉钉）

## Objective

为 bizOps 管理员提供可视化审批流配置能力，并在 `apps/bizOps/test.html` 交付可交互原型，验证：配置 → 发布 → 发起 → 审批/驳回/撤销 → 待办/已办全链路。

### User Stories

1. 作为管理员，我可以树形配置审批节点、抄送、条件分支并发布版本。
2. 作为发起人，我可以基于已发布流程发起实例。
3. 作为审批人，我可以在待办中同意/驳回；发起人可以撤销未结束流程。
4. 作为管理员，我可以看到流程定义版本列表。

## ASSUMPTIONS

1. 原型为单文件 HTML（可内联 CSS/JS），用浏览器直接打开或静态服务访问。
2. 数据全部存 `localStorage`，无后端。
3. 演示账号内置 3～5 个用户/角色/部门，可切换当前登录人。
4. 条件字段使用固定示例业务字段（如金额、部门、合同类型）。
5. 「会签」= 全部同意才通过；「或签」= 任一人同意即通过；「依次」= 按序全部同意。
6. 驳回默认退回发起人并结束（或回到发起可重新提交，原型选「结束为驳回」）。
→ 若不符请立即纠正。

## Tech Stack

- 单页：原生 HTML + CSS + Vanilla JS（零构建依赖，便于 `test.html` 直接打开）
- UI 风格：仿钉钉审批树（竖向卡片 + 添加按钮 + 右侧抽屉配置）
- 存储：`localStorage` keys：`sf_flow_defs` / `sf_flow_instances` / `sf_flow_session`

## Commands

```bash
# 直接打开
start apps/bizOps/test.html

# 或静态服务（可选）
npx serve apps/bizOps
```

## Project Structure（原型阶段）

```
apps/bizOps/test.html          → 完整原型（设计器 + 运行时）
docs/ideas/...                 → 概念一页纸
docs/specs/...                 → 本规格
tasks/plan.md / todo.md        → 实现计划
.cursor/rules/approval-flow.mdc → Agent 上下文
```

正式落地（后续，不在本次原型）：

```
apps/bizOps/src/views/workflow/
  designer/   → 树形设计器组件
  runtime/    → 待办/已办/发起
  model/      → ProcessDefinition 类型与校验
```

## Data Model

### ProcessDefinition

```ts
interface ProcessDefinition {
  id: string
  key: string              // 业务标识，如 contract_approve
  name: string
  version: number
  status: 'draft' | 'published' | 'disabled'
  nodes: FlowNode          // 树根 = 发起人节点
  createdAt: string
  updatedAt: string
}
```

### FlowNode（树）

```ts
type NodeType = 'start' | 'approval' | 'cc' | 'condition' | 'end'

interface FlowNode {
  id: string
  type: NodeType
  name: string
  // approval
  assigneeType?: 'user' | 'role' | 'dept'
  assigneeIds?: string[]
  approveMode?: 'or' | 'and' | 'sequential'  // 或签/会签/依次
  // cc
  ccIds?: string[]
  // condition: 子分支
  conditions?: ConditionBranch[]
  // 线性后继（非 condition）
  child?: FlowNode | null
}

interface ConditionBranch {
  id: string
  name: string
  expression: {
    field: string    // amount | deptId | contractType
    op: 'eq' | 'gt' | 'gte' | 'lt' | 'lte' | 'neq'
    value: string | number
  }
  child: FlowNode | null
}
```

### ProcessInstance

```ts
interface ProcessInstance {
  id: string
  definitionId: string
  definitionKey: string
  definitionVersion: number
  title: string
  formData: Record<string, any>
  status: 'running' | 'approved' | 'rejected' | 'revoked'
  currentNodeIds: string[]
  tasks: TaskItem[]
  timeline: TimelineItem[]
  starterId: string
  createdAt: string
  updatedAt: string
}
```

## Capability Matrix（原型必须可演示）

| 能力 | 行为 |
|------|------|
| 指定人/角色/部门 | 审批节点可选三类 assignee |
| 或签 | 任一候选人同意 → 节点通过 |
| 会签 | 全部同意 → 节点通过；任一人驳回 → 流程驳回 |
| 依次审批 | 按 assigneeIds 顺序解锁 |
| 条件分支 | 根据 formData 走匹配分支，无匹配走默认「其他」 |
| 抄送 | 节点到达时写入 timeline，不阻塞 |
| 驳回 | 流程 status=rejected，待办关闭 |
| 撤销 | 仅发起人且 running 时可撤销 |
| 版本发布 | draft 发布后 version+1，旧 published 可保留历史 |
| 发起/待办/已办 | 三栏工作台按当前用户过滤 |

## UI 信息架构

1. **顶栏**：切换「流程设计」/「工作台」；当前用户下拉
2. **流程设计**：左侧定义列表；中间树画布；右侧节点配置抽屉
3. **工作台**：发起表单 | 我的待办 | 我的已办 | 我发起的

## Code Style（原型）

- 函数命名：`createDefinition` / `publishDefinition` / `startInstance` / `completeTask`
- 状态单一 `AppState`，`render()` 全量重绘或分区域重绘
- 注释仅保留关键引擎语义处

## Testing Strategy

- 手工场景清单（见 Success Criteria）
- 无单测要求（单文件原型）
- 正式组件化后：Vitest 测引擎纯函数（或签/会签/条件求值）

## Boundaries

- Always：能力矩阵每项至少一条可点通路径；JSON 可导出查看
- Ask first：引入 npm 依赖、改正式 bizOps 路由/页面、对接真实 API
- Never：删除或改写现有钉钉审批线上代码；在原型里假装已接生产引擎

## Success Criteria

- [ ] 可新建流程并配置：审批（三种人）+ 或签/会签/依次 + 条件 + 抄送 + 结束
- [ ] 可发布版本，列表显示 version/status
- [ ] 切换用户后，待办只显示当前用户任务
- [ ] 或签/会签/依次三种模式行为符合上表
- [ ] 条件分支按金额等字段走不同审批人
- [ ] 驳回、撤销后实例状态正确，待办清空
- [ ] 刷新页面 localStorage 数据仍在

## Open Questions

- 正式版驳回是「结束」还是「退回指定节点」？
- 条件「其他」分支是否强制必填？

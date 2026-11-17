# Matt Pocock Engineering Skills 配置

- 本文件取代 upstream 的 `docs/agents/issue-tracker.md`、`docs/agents/triage-labels.md`、`docs/agents/domain.md` 三个配置文件；本仓不创建 `docs/agents/`，Skill 按这些路径查配置时读本文件对应章节。
- 三节语义沿用 upstream 对应 seed 模板，只把路径替换为本仓落位。

## Issue tracker

- 固定 **Local markdown**：不接入 GitHub / GitLab / Jira / Linear，Skill 一律读写本地 markdown 文件。
- tracker 根目录 `.lazy-boss/mattpocock/`；一个 feature 一个目录 `.lazy-boss/mattpocock/YYYYMMDD-<feature-slug>/`，`<feature-slug>` 用 kebab-case。
- 目录与文件约定：
  - spec：`.lazy-boss/mattpocock/YYYYMMDD-<feature-slug>/spec.md`
  - 实现类 issue 一票一文件：`.lazy-boss/mattpocock/YYYYMMDD-<feature-slug>/issues/<NN>-<slug>.md`，从 `01` 起编号，不合并成单个 tickets 文件
  - triage 状态写在 issue 文件靠顶部的 `Status:` 行，角色字符串见「Triage」节
  - 评论与对话历史追加到文件末尾的 `## Comments` 标题下
- Skill 说「publish to the issue tracker」时：在 `.lazy-boss/mattpocock/YYYYMMDD-<feature-slug>/` 下新建文件，目录不存在则先建。
- Skill 说「fetch the relevant ticket」时：读引用路径指向的文件；用户通常直接给出路径或 issue 编号。
- `/wayfinder` 的 wayfinding 操作：
  - map：`.lazy-boss/mattpocock/YYYYMMDD-<feature-slug>/map.md`，正文分 Notes / Decisions-so-far / Fog
  - child ticket：`.lazy-boss/mattpocock/YYYYMMDD-<feature-slug>/issues/NN-<slug>.md`，从 `01` 起编号，问题写在正文；`Type:` 行记录 `research`/`prototype`/`grilling`/`task`，`Status:` 行记录 `claimed`/`resolved`
  - 阻塞：文件靠顶部的 `Blocked by: NN, NN` 行；所列文件全部 `resolved` 即解除阻塞
  - Frontier：扫描 `.lazy-boss/mattpocock/YYYYMMDD-<feature-slug>/issues/`，取未解决、未阻塞、未认领的文件，编号小者优先
  - Claim：动手前先写 `Status: claimed` 并保存
  - Resolve：在 `## Answer` 标题下追加答案，写 `Status: resolved`，再把 context 指针（gist + 链接）追加到 `map.md` 的 Decisions-so-far

## Triage

- canonical role 集以 upstream `/triage` 的 Roles 一节为准，不重命名、不裁剪：category 角色 `bug`、`enhancement`；state 角色 `needs-triage`、`needs-info`、`ready-for-agent`、`ready-for-human`、`wontfix`。
- 本仓 label 字符串与 canonical role 同名（identity mapping），不引入别名。
- 每个 triaged issue 恰好带一个 category 角色和一个 state 角色；state 角色冲突时上报维护者裁决，不自行选择。
- 本地 markdown tracker 没有 label 字段：state 角色落在 issue 文件靠顶部的 `Status:` 行，取值与 canonical role 同名。

## Domain Context

- 布局为 **multi-context**。
- context 粒度 = `apps/` 下的每个应用目录，`<context-slug>` 取该目录名（如 `apps/oa` → `oa`、`apps/satManager` → `satManager`、`apps/quality-confirm` → `quality-confirm`）。
- 跨 context 的共享概念与系统级 ADR 落在根 `.lazy-boss/mattpocock/`：`CONTEXT.md`、`CONTEXT-MAP.md`、`docs/adr/`。
- context 私有词汇表与 ADR 落在 `.lazy-boss/mattpocock/<context-slug>/`：`CONTEXT.md`、`docs/adr/`。
- `apps/common` 与 `packages/*` 是跨应用共享模块，不单独作 context，其概念写入根 `CONTEXT.md`。
- 探索代码库前先读：
  - `.lazy-boss/mattpocock/CONTEXT-MAP.md` 定位 context，再读对应 context 的 `CONTEXT.md`
  - `CONTEXT-MAP.md` 不存在则读根 `.lazy-boss/mattpocock/CONTEXT.md`
  - 相关 ADR：系统级读 `.lazy-boss/mattpocock/docs/adr/`，context 级读 `.lazy-boss/mattpocock/<context-slug>/docs/adr/`
  - 文件不存在时静默继续：不提示缺失，也不预先建议创建；`/domain-modeling`（经 `/grill-with-docs`、`/improve-codebase-architecture` 到达）在术语或决策真正敲定时才惰性创建
- 输出命名领域概念（issue 标题、重构提案、假设、测试名）时用 `CONTEXT.md` 定义的术语，不漂移到词汇表明确避免的同义词。
- 概念不在词汇表里视为信号：要么是自造了项目不用的语言（重新考虑），要么是真实缺口（记给 `/domain-modeling`）。
- 输出与现有 ADR 冲突时显式标注来源 ADR，不静默覆盖。

## 不变量

- repo-level 配置只写入本文件：不创建或修改仓库根 `AGENTS.md` / `CLAUDE.md` 的 `## Agent skills` 配置块。
- 不在仓库根创建 `GLOSSARY.md`、`GLOSSARY-MAP.md`、`CONTEXT.md`、`CONTEXT-MAP.md` 或 `docs/adr/`。
- 不修改 upstream skill 包（`mattpocock` skills）下的任何文件。

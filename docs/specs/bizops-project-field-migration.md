# Spec: bizOps 项目管理字段改造前端对接

## 1. Objective

将 `apps/bizOps` 项目模块前端与后端 `/project/*` 字段改造对齐，保证创建、更新、分页查询、详情、审批展示可用。合同模块不受影响。

成功标准：
- 创建/更新入参符合文档校验与枚举（数字 code）
- 列表/筛选使用新字段；已删除字段不再展示
- 编辑通过 `/project/detail` 回填全量详情
- 审批 PC/H5、版本对比展示新字段并可 diff

## 2. Commands

```bash
pnpm i -w
cd apps/bizOps && pnpm run dev
pnpm run lint
pnpm run build
```

验证方式：代码审查 + TypeScript/ESLint；**不使用浏览器预览**。

## 3. Project Structure

```
apps/bizOps/src/api/project.ts              # API + 类型
apps/bizOps/src/constants/projectEnums.ts   # 枚举 { code, label }
apps/bizOps/src/views/project/              # 列表/表单/审批/版本
apps/bizOps/src/views/project/h5/           # H5 审批（OA 引用）
```

## 4. Code Style

- 沿用现有 Vue 3 + Element Plus + `@monorepo/ui` 模式
- 枚举选项形如 `{ label: '开拓项目', value: 1 }`（Select 用 value=code）
- 金额单位万元，最多 2 位小数
- 日期 `YYYY-MM-DD`
- Prettier：单引号、无分号、2 空格

## 5. Field Contract（摘要）

### 删除
`projectAbbreviation`、`creatorUserId`、`customerName`、`developmentCycle`、`projectBackground`

### 改名
- `fundingSource` → `fundingChannel`
- `projectAttributes` → `projectTypeAttr`（且改为数字枚举）

### 类型变更
- `projectCategory`: string → number 枚举（1 技术服务 / 2 产品销售）；原「型号类别」下线

### 新增（关键）
`projectType`、`businessType`、`undertakingUnit`、`budgetEstimate`、`estimatedTotalCost`、`reservedCost`、`reservedCostCalc`(只读)、`devStartDate`、`devEndDate`、`devDurationDays`、`devDurationDaysCalc`(只读)、`schedulePlan`、`taskSourceList: string[]`、`attachmentList: {id?, fileName, fileUrl, fileSize}[]`

### 计算约定
- `reservedCost` 默认 `budgetEstimate - estimatedTotalCost`
- `devDurationDays` 默认 `devEndDate - devStartDate + 1`
- 用户可覆盖；对比 Calc 字段可提示人工修正

### 子表覆盖
不传/null 不变；`[]` 清空；有值全量替换。编辑必须回传完整列表。

## 6. Testing Strategy

- 静态：改动文件 TypeScript / lint 无新增错误
- 对照：字段名与文档 §3–§8 逐项核对
- 边界：编辑保存携带完整 `taskSourceList`/`attachmentList`；不误传 `[]` 清空（除非用户清空）

## 7. Boundaries

**Always do**
- 枚举传数字 code
- 与文档校验文案对齐（如「项目名称不能为空」）
- 最小改动，不改合同模块

**Ask first**
- SearchBar 是否加全量筛选项
- 附件上传具体 FormData 字段若与惯例不同

**Never do**
- 用浏览器验证前端
- 硬编码 `businessType` 为 1~N 循环
- 改 `/contract/*` 相关逻辑

## 8. Assumptions（待确认）

1. 改造范围含：API、创建编辑、列表、搜索、审批详情、H5、版本列表
2. `taskSourceList` 用可增删的多行 Input
3. 附件：Upload + `/project/addRemoteFile`，结果写入 `attachmentList`
4. SearchBar 至少更新关键字提示；筛选项按确认结果实现
5. `getProjectDetailApi` 编辑时必须调用

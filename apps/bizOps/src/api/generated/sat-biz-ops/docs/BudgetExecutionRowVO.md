# BudgetExecutionRowVO

预算执行跟踪列表行

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**index** | **number** | 序号 | [optional] [default to undefined]
**projectId** | **string** | 项目ID | [optional] [default to undefined]
**projectName** | **string** | 项目名称 | [optional] [default to undefined]
**budgetYear** | **number** | 预算年度 | [optional] [default to undefined]
**projectFullName** | **string** | 项目全称：年份 + 项目名称 | [optional] [default to undefined]
**projectNumber** | **string** | 项目编号 | [optional] [default to undefined]
**projectType** | **number** | 项目类型：1-预研项目（开拓），2-型号项目（立项） | [optional] [default to undefined]
**projectTypeLabel** | **string** | 项目类型名称：预研项目 / 型号项目 | [optional] [default to undefined]
**budgetAmount** | **number** | 预算数（万元） | [optional] [default to undefined]
**execAmount** | **number** | 已执行（万元） | [optional] [default to undefined]
**balanceAmount** | **number** | 结余（万元）&#x3D; 预算数 - 已执行 | [optional] [default to undefined]
**execRate** | **number** | 完成率（已执行 / 预算数，4位小数；预算数为0时为空） | [optional] [default to undefined]
**execStatus** | **number** | 执行状态：1-未开始，2-未执行，3-执行中，4-已完成 | [optional] [default to undefined]
**execStatusName** | **string** | 执行状态名称 | [optional] [default to undefined]

## Example

```typescript
import { BudgetExecutionRowVO } from './api';

const instance: BudgetExecutionRowVO = {
    index,
    projectId,
    projectName,
    budgetYear,
    projectFullName,
    projectNumber,
    projectType,
    projectTypeLabel,
    budgetAmount,
    execAmount,
    balanceAmount,
    execRate,
    execStatus,
    execStatusName,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

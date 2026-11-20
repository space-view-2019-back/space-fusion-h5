# BudgetImportRowVO

预算导入解析行

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**rowNo** | **number** | Excel 行号 | [optional] [default to undefined]
**projectName** | **string** | Excel 项目名，如「2026年 QX-1」 | [optional] [default to undefined]
**projectId** | **string** | 系统项目ID | [optional] [default to undefined]
**projectCode** | **string** | 系统项目编号 | [optional] [default to undefined]
**systemProjectName** | **string** | 系统项目名称 | [optional] [default to undefined]
**subjectName** | **string** | Excel 一级科目 | [optional] [default to undefined]
**configId** | **string** | 命中的模板科目ID | [optional] [default to undefined]
**configName** | **string** | 命中的模板科目名 | [optional] [default to undefined]
**detailName** | **string** | 动态明细名 | [optional] [default to undefined]
**amount** | **number** | 本年预算数 | [optional] [default to undefined]
**execAmount** | **number** | 完成数（已执行） | [optional] [default to undefined]
**matched** | **boolean** | 是否匹配成功 | [optional] [default to undefined]
**message** | **string** | 未匹配原因/提示 | [optional] [default to undefined]

## Example

```typescript
import { BudgetImportRowVO } from './api';

const instance: BudgetImportRowVO = {
    rowNo,
    projectName,
    projectId,
    projectCode,
    systemProjectName,
    subjectName,
    configId,
    configName,
    detailName,
    amount,
    execAmount,
    matched,
    message,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

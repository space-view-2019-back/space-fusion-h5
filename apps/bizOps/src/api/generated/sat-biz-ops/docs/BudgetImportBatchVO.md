# BudgetImportBatchVO

预算导入批次列表项

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 批次ID | [optional] [default to undefined]
**budgetYear** | **number** | 预算年度 | [optional] [default to undefined]
**versionNo** | **number** | 同年度版本号 | [optional] [default to undefined]
**fileName** | **string** | 文件名 | [optional] [default to undefined]
**deptName** | **string** | 表内部门 | [optional] [default to undefined]
**importMode** | **number** | 导入模式：1-整单覆盖，2-仅覆盖出现科目 | [optional] [default to undefined]
**importModeName** | **string** | 导入模式名称 | [optional] [default to undefined]
**status** | **number** | 状态：1-成功，2-部分成功，3-失败 | [optional] [default to undefined]
**statusName** | **string** | 状态名称 | [optional] [default to undefined]
**totalRows** | **number** | Excel 数据行总数 | [optional] [default to undefined]
**matchedRows** | **number** | 匹配行数 | [optional] [default to undefined]
**skippedRows** | **number** | 跳过行数 | [optional] [default to undefined]
**projectCount** | **number** | 项目数 | [optional] [default to undefined]
**diffJson** | **string** | 差异摘要JSON | [optional] [default to undefined]
**errorJson** | **string** | 错误/警告明细JSON | [optional] [default to undefined]
**createdAt** | **string** | 导入时间 | [optional] [default to undefined]
**createdBy** | **string** | 导入人ID | [optional] [default to undefined]

## Example

```typescript
import { BudgetImportBatchVO } from './api';

const instance: BudgetImportBatchVO = {
    id,
    budgetYear,
    versionNo,
    fileName,
    deptName,
    importMode,
    importModeName,
    status,
    statusName,
    totalRows,
    matchedRows,
    skippedRows,
    projectCount,
    diffJson,
    errorJson,
    createdAt,
    createdBy,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

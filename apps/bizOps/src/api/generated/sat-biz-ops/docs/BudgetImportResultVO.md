# BudgetImportResultVO

预算导入结果

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**batchId** | **string** | 导入批次ID | [optional] [default to undefined]
**versionNo** | **number** | 同年度版本号 | [optional] [default to undefined]
**status** | **number** | 批次状态：1-成功，2-部分成功，3-失败 | [optional] [default to undefined]
**statusName** | **string** | 批次状态名称 | [optional] [default to undefined]
**message** | **string** | 结果说明 | [optional] [default to undefined]
**importedProjects** | **number** | 导入项目数 | [optional] [default to undefined]
**importedRows** | **number** | 导入行数 | [optional] [default to undefined]
**skippedRows** | **number** | 跳过行数 | [optional] [default to undefined]
**unmatchedProjects** | **Array&lt;string&gt;** | 未匹配项目（导入后需先新建项目） | [optional] [default to undefined]
**warnings** | **Array&lt;string&gt;** | 警告 | [optional] [default to undefined]

## Example

```typescript
import { BudgetImportResultVO } from './api';

const instance: BudgetImportResultVO = {
    batchId,
    versionNo,
    status,
    statusName,
    message,
    importedProjects,
    importedRows,
    skippedRows,
    unmatchedProjects,
    warnings,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

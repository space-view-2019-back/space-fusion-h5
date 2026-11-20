# BudgetImportPreviewVO

预算导入预览结果

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**budgetYear** | **number** | 预算年度 | [optional] [default to undefined]
**deptName** | **string** | 表内部门（Excel B2） | [optional] [default to undefined]
**fileName** | **string** | 文件名 | [optional] [default to undefined]
**fileMd5** | **string** | 文件 MD5 | [optional] [default to undefined]
**duplicateFile** | **boolean** | 是否与历史导入文件重复 | [optional] [default to undefined]
**duplicateMessage** | **string** | 重复文件提示 | [optional] [default to undefined]
**totalRows** | **number** | Excel 数据行总数 | [optional] [default to undefined]
**matchedRows** | **number** | 匹配成功行数 | [optional] [default to undefined]
**skippedRows** | **number** | 跳过行数 | [optional] [default to undefined]
**projectCount** | **number** | 涉及项目数 | [optional] [default to undefined]
**totalAmount** | **number** | 本年预算数合计 | [optional] [default to undefined]
**totalExecAmount** | **number** | 完成数合计 | [optional] [default to undefined]
**newRows** | **number** | 新增行数 | [optional] [default to undefined]
**updateRows** | **number** | 变更行数 | [optional] [default to undefined]
**deleteRows** | **number** | 删除行数（整单覆盖时） | [optional] [default to undefined]
**canImport** | **boolean** | 是否可导入 | [optional] [default to undefined]
**message** | **string** | 总体提示 | [optional] [default to undefined]
**unmatchedProjects** | **Array&lt;string&gt;** | 未匹配项目 | [optional] [default to undefined]
**unmatchedSubjects** | **Array&lt;string&gt;** | 未匹配科目 | [optional] [default to undefined]
**warnings** | **Array&lt;string&gt;** | 警告 | [optional] [default to undefined]
**errors** | **Array&lt;string&gt;** | 错误 | [optional] [default to undefined]
**rows** | [**Array&lt;BudgetImportRowVO&gt;**](BudgetImportRowVO.md) | 解析行明细 | [optional] [default to undefined]

## Example

```typescript
import { BudgetImportPreviewVO } from './api';

const instance: BudgetImportPreviewVO = {
    budgetYear,
    deptName,
    fileName,
    fileMd5,
    duplicateFile,
    duplicateMessage,
    totalRows,
    matchedRows,
    skippedRows,
    projectCount,
    totalAmount,
    totalExecAmount,
    newRows,
    updateRows,
    deleteRows,
    canImport,
    message,
    unmatchedProjects,
    unmatchedSubjects,
    warnings,
    errors,
    rows,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

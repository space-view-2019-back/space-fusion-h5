# BudgetAnalysisColumnVO

项目预算完成分析表列定义

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**columnId** | **number** | 列号，从 1 开始 | [optional] [default to undefined]
**name** | **string** | 列名 | [optional] [default to undefined]
**groupName** | **string** | 分组名：上年 / 本年；科目列无分组 | [optional] [default to undefined]
**dataType** | **string** | 数据类型 | [optional] [default to undefined]
**configType** | **string** | 配置类型：0-常规，3-可输入，4-金额列，6-自动计算 | [optional] [default to undefined]

## Example

```typescript
import { BudgetAnalysisColumnVO } from './api';

const instance: BudgetAnalysisColumnVO = {
    columnId,
    name,
    groupName,
    dataType,
    configType,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

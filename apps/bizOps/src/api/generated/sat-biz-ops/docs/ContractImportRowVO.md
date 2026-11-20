# ContractImportRowVO

合同导入解析行，字段与合同创建DTO一致

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**rowNum** | **number** | Excel 行号 | [optional] [default to undefined]
**contractName** | **string** | 合同名称 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号 | [optional] [default to undefined]
**counterpartyUnit** | **string** | 对方单位 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型：RECEIVABLE-项目收款合同，EXPENDITURE-项目付款合同 | [optional] [default to undefined]
**procurementMethod** | **string** | 采购方式，中文原文 | [optional] [default to undefined]
**signingDate** | **string** | 签署时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**contractHandlerName** | **string** | 合同经办人姓名，模板填写的姓名原文 | [optional] [default to undefined]

## Example

```typescript
import { ContractImportRowVO } from './api';

const instance: ContractImportRowVO = {
    rowNum,
    contractName,
    contractNumber,
    counterpartyUnit,
    contractNature,
    procurementMethod,
    signingDate,
    contractHandlerName,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

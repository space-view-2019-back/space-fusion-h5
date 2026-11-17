# ContractPageQueryDTO

合同分页查询DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BContracts&gt;**](BContracts.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBContracts**](PageBContracts.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBContracts**](PageBContracts.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**contractName** | **string** | 合同名称，模糊查询 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号，模糊查询 | [optional] [default to undefined]
**counterpartyUnit** | **string** | 对方单位，模糊查询 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型：项目收款合同、项目付款合同 | [optional] [default to undefined]
**projectName** | **string** | 所属项目名称，模糊查询 | [optional] [default to undefined]
**contractHandlerId** | **string** | 合同经办人ID | [optional] [default to undefined]
**id** | **string** | 数据ID | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractPageQueryDTO } from './api';

const instance: ContractPageQueryDTO = {
    records,
    total,
    size,
    current,
    orders,
    optimizeCountSql,
    searchCount,
    optimizeJoinOfCountSql,
    maxLimit,
    countId,
    contractName,
    contractNumber,
    counterpartyUnit,
    contractNature,
    projectName,
    contractHandlerId,
    id,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

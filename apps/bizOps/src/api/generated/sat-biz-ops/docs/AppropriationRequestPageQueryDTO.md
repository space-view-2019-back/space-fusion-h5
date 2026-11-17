# AppropriationRequestPageQueryDTO

合同经费拨款请示分页查询DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BAppropriationRequest&gt;**](BAppropriationRequest.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBAppropriationRequest**](PageBAppropriationRequest.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBAppropriationRequest**](PageBAppropriationRequest.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**id** | **string** | 拨款请示ID | [optional] [default to undefined]
**projectId** | **string** | 项目ID | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractNodeId** | **string** | 合同节点ID | [optional] [default to undefined]
**projectName** | **string** | 项目名称，模糊查询 | [optional] [default to undefined]
**contractName** | **string** | 合同名称，模糊查询 | [optional] [default to undefined]
**invoiceType** | **string** | 发票类型，模糊查询 | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { AppropriationRequestPageQueryDTO } from './api';

const instance: AppropriationRequestPageQueryDTO = {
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
    id,
    projectId,
    contractId,
    contractNodeId,
    projectName,
    contractName,
    invoiceType,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

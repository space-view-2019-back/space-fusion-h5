# ContractFavoritePageQueryDTO

合同收藏分页查询DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;RContractFavorite&gt;**](RContractFavorite.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageRContractFavorite**](PageRContractFavorite.md) |  | [optional] [default to undefined]
**searchCount** | [**PageRContractFavorite**](PageRContractFavorite.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**contractName** | **string** | 合同名称，模糊查询 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号，模糊查询 | [optional] [default to undefined]
**counterpartyUnit** | **string** | 对方单位，模糊查询 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型：项目收款合同、项目付款合同 | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractFavoritePageQueryDTO } from './api';

const instance: ContractFavoritePageQueryDTO = {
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
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

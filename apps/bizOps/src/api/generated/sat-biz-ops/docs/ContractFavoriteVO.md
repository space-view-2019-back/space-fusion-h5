# ContractFavoriteVO

合同收藏列表VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**favoriteId** | **string** | 收藏记录ID | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractName** | **string** | 合同名称 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号 | [optional] [default to undefined]
**counterpartyUnit** | **string** | 对方单位 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型：RECEIVABLE-收款合同，EXPENDITURE-付款合同 | [optional] [default to undefined]
**signingDate** | **string** | 签署时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**procurementMethod** | **string** | 采购方式 | [optional] [default to undefined]
**contractHandlerId** | **string** | 合同经办人ID | [optional] [default to undefined]
**favoritedAt** | **string** | 收藏时间，格式 yyyy-MM-dd HH:mm:ss | [optional] [default to undefined]

## Example

```typescript
import { ContractFavoriteVO } from './api';

const instance: ContractFavoriteVO = {
    favoriteId,
    contractId,
    contractName,
    contractNumber,
    counterpartyUnit,
    contractNature,
    signingDate,
    procurementMethod,
    contractHandlerId,
    favoritedAt,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

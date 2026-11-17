# ReceiptNoticePageQueryDTO

到款通知单分页查询DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BReceiptNotice&gt;**](BReceiptNotice.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBReceiptNotice**](PageBReceiptNotice.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBReceiptNotice**](PageBReceiptNotice.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**id** | **string** | 到款通知单ID | [optional] [default to undefined]
**projectId** | **string** | 项目ID | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractNodeId** | **string** | 合同节点ID | [optional] [default to undefined]
**projectName** | **string** | 项目名称，模糊查询 | [optional] [default to undefined]
**contractName** | **string** | 合同名称，模糊查询 | [optional] [default to undefined]
**payerUnit** | **string** | 付款单位，模糊查询 | [optional] [default to undefined]
**receiptDateStart** | **string** | 到款日期起，格式 yyyy-MM-dd | [optional] [default to undefined]
**receiptDateEnd** | **string** | 到款日期止，格式 yyyy-MM-dd | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { ReceiptNoticePageQueryDTO } from './api';

const instance: ReceiptNoticePageQueryDTO = {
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
    payerUnit,
    receiptDateStart,
    receiptDateEnd,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

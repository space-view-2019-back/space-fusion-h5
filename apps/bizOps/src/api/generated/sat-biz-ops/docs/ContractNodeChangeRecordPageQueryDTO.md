# ContractNodeChangeRecordPageQueryDTO

合同节点变更记录分页查询DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BContractNodeChangeRecord&gt;**](BContractNodeChangeRecord.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBContractNodeChangeRecord**](PageBContractNodeChangeRecord.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBContractNodeChangeRecord**](PageBContractNodeChangeRecord.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**id** | **string** | 变更记录ID | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractSubjectId** | **string** | 合同标的ID | [optional] [default to undefined]
**contractNodeId** | **string** | 合同节点ID | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型：RECEIVABLE-收款合同，EXPENDITURE-付款合同 | [optional] [default to undefined]
**actionType** | **string** | 变更动作类型：CONFIRM-确认完成，ADJUST-节点调整 | [optional] [default to undefined]
**approvalStatus** | **string** | 审批状态 | [optional] [default to undefined]
**createdBy** | **string** | 变更人ID | [optional] [default to undefined]
**createdStart** | **string** | 变更时间起，格式 yyyy-MM-dd HH:mm:ss | [optional] [default to undefined]
**createdEnd** | **string** | 变更时间止，格式 yyyy-MM-dd HH:mm:ss | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractNodeChangeRecordPageQueryDTO } from './api';

const instance: ContractNodeChangeRecordPageQueryDTO = {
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
    contractId,
    contractSubjectId,
    contractNodeId,
    contractNature,
    actionType,
    approvalStatus,
    createdBy,
    createdStart,
    createdEnd,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

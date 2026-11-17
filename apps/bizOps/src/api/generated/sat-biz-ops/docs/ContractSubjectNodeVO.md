# ContractSubjectNodeVO

合同节点VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**nodeId** | **string** | 节点ID | [optional] [default to undefined]
**nodeName** | **string** | 节点名称 | [optional] [default to undefined]
**plannedDate** | **string** | 计划时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**taxNodeAmount** | **number** | 节点金额（含税） | [optional] [default to undefined]
**taxValidNodeAmount** | **number** | 节点确认金额（含税） | [optional] [default to undefined]
**actualCompletionDate** | **string** | 实际完成时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**nodeStatus** | **string** | 节点状态 | [optional] [default to undefined]
**updatedAt** | **string** | 更新时间 | [optional] [default to undefined]
**confirmUserId** | **string** | 确认人ID | [optional] [default to undefined]
**completeNodeInvoice** | **boolean** | 是否完成节点发票 | [optional] [default to undefined]
**invoiceTotal** | **number** | 发票金额 | [optional] [default to undefined]
**dingCountMap** | [**{ [key: string]: ContractSubjectNodeVODingCountMapValue; }**](ContractSubjectNodeVODingCountMapValue.md) | 钉钉实例计数信息 | [optional] [default to undefined]
**paymentInfos** | [**Array&lt;PaymentInfo&gt;**](PaymentInfo.md) | 付款明细 | [optional] [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractSubjectNodeVO } from './api';

const instance: ContractSubjectNodeVO = {
    id,
    nodeId,
    nodeName,
    plannedDate,
    taxNodeAmount,
    taxValidNodeAmount,
    actualCompletionDate,
    nodeStatus,
    updatedAt,
    confirmUserId,
    completeNodeInvoice,
    invoiceTotal,
    dingCountMap,
    paymentInfos,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

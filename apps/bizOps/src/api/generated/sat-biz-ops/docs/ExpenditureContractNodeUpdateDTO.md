# ExpenditureContractNodeUpdateDTO

支出合同节点更新DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 节点ID，必填 | [default to undefined]
**nodeId** | **string** | 节点ID | [optional] [default to undefined]
**nodeName** | **string** | 节点名称，必填，最长200字 | [default to undefined]
**plannedDate** | **string** | 计划时间，必填，格式 yyyy-MM-dd | [default to undefined]
**actualCompletionDate** | **string** | 实际完成时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**completeNodeInvoice** | **boolean** | 是否完成节点发票 | [optional] [default to undefined]
**nodeAmountIncludingTax** | **number** | 节点金额（含税），必填，必须大于0 | [default to undefined]
**paymentInfos** | [**Array&lt;PaymentInfo&gt;**](PaymentInfo.md) | 付款明细，必填 | [default to undefined]

## Example

```typescript
import { ExpenditureContractNodeUpdateDTO } from './api';

const instance: ExpenditureContractNodeUpdateDTO = {
    id,
    nodeId,
    nodeName,
    plannedDate,
    actualCompletionDate,
    completeNodeInvoice,
    nodeAmountIncludingTax,
    paymentInfos,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

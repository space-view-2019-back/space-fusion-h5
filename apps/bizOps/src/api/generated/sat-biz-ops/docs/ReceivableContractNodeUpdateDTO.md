# ReceivableContractNodeUpdateDTO

收入合同节点更新DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 节点ID，必填 | [default to undefined]
**nodeId** | **string** | 节点ID | [optional] [default to undefined]
**nodeName** | **string** | 节点名称，必填，最长200字 | [default to undefined]
**plannedDate** | **string** | 计划时间，必填，格式 yyyy-MM-dd | [default to undefined]
**actualCompletionDate** | **string** | 实际完成时间，格式 yyyy-MM-dd | [optional] [default to undefined]

## Example

```typescript
import { ReceivableContractNodeUpdateDTO } from './api';

const instance: ReceivableContractNodeUpdateDTO = {
    id,
    nodeId,
    nodeName,
    plannedDate,
    actualCompletionDate,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

# ContractSubjectNodeDTO

合同节点DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**nodeId** | **string** | 节点ID | [optional] [default to undefined]
**contractSubjectId** | **string** | 合同标的ID | [optional] [default to undefined]
**nodeName** | **string** | 节点名称，必填，最长200字 | [default to undefined]
**plannedDate** | **string** | 计划时间，必填，格式 yyyy-MM-dd | [default to undefined]
**taxNodeAmount** | **number** | 节点金额（含税），必填，必须大于0.000001 | [default to undefined]
**actualCompletionDate** | **string** | 实际完成时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**confirmUserId** | **string** | 确认人ID，必填 | [default to undefined]
**changeReason** | **string** | 变更原因；变更计划时间时必填，最长500字 | [optional] [default to undefined]
**proofFiles** | [**Array&lt;ProofFileDTO&gt;**](ProofFileDTO.md) | 证明材料；收款节点变更计划时间时必填 | [optional] [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractSubjectNodeDTO } from './api';

const instance: ContractSubjectNodeDTO = {
    id,
    nodeId,
    contractSubjectId,
    nodeName,
    plannedDate,
    taxNodeAmount,
    actualCompletionDate,
    confirmUserId,
    changeReason,
    proofFiles,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

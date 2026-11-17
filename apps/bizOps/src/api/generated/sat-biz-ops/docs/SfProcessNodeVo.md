# SfProcessNodeVo

审批信息，必填；审批流节点列表

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** |  | [default to undefined]
**templateId** | **string** |  | [default to undefined]
**nodeName** | **string** |  | [default to undefined]
**nodeType** | **string** |  | [default to undefined]
**applyType** | **string** |  | [optional] [default to undefined]
**sequence** | **number** |  | [default to undefined]
**required** | **boolean** |  | [optional] [default to undefined]
**applyKey** | **string** |  | [optional] [default to undefined]
**autoApply** | **boolean** |  | [optional] [default to undefined]
**description** | **string** |  | [optional] [default to undefined]
**groupKey** | **number** |  | [optional] [default to undefined]
**handleInfos** | [**Array&lt;UserBasicInfoVo&gt;**](UserBasicInfoVo.md) |  | [optional] [default to undefined]

## Example

```typescript
import { SfProcessNodeVo } from './api';

const instance: SfProcessNodeVo = {
    id,
    templateId,
    nodeName,
    nodeType,
    applyType,
    sequence,
    required,
    applyKey,
    autoApply,
    description,
    groupKey,
    handleInfos,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

# RemoveProcessDTO

删除流程DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**dataId** | **string** | 数据ID，必填 | [default to undefined]
**nodeVos** | [**Array&lt;SfProcessNodeVo&gt;**](SfProcessNodeVo.md) | 审批信息，必填；审批流节点列表 | [default to undefined]

## Example

```typescript
import { RemoveProcessDTO } from './api';

const instance: RemoveProcessDTO = {
    dataId,
    nodeVos,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

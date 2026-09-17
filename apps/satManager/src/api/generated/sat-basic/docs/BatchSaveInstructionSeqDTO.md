# BatchSaveInstructionSeqDTO

批量保存指令序列请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**dataList** | [**Array&lt;InstructionSeqGroupDTO&gt;**](InstructionSeqGroupDTO.md) | 指令序列分组列表 | [default to undefined]
**signKey** | **string** | 签名密钥 | [default to undefined]

## Example

```typescript
import { BatchSaveInstructionSeqDTO } from './api';

const instance: BatchSaveInstructionSeqDTO = {
    satelliteId,
    dataList,
    signKey,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

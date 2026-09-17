# UserInsSeqDTO

用户指令序列明细请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**type** | **string** | 指令类型 | [default to undefined]
**code** | **string** | 指令代号 | [default to undefined]
**name** | **string** | 指令名称 | [default to undefined]
**content** | **string** | 指令内容 | [default to undefined]
**instructionId** | **string** | 指令ID（对应b_instruction表） | [optional] [default to undefined]

## Example

```typescript
import { UserInsSeqDTO } from './api';

const instance: UserInsSeqDTO = {
    type,
    code,
    name,
    content,
    instructionId,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

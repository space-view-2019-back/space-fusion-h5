# ProofFileDTO

证明材料文件DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**fileName** | **string** | 文件名，非必填 | [optional] [default to undefined]
**fileUrl** | **string** | 文件访问地址，必填；文件上传后返回的访问地址 | [default to undefined]
**fileSize** | **string** | 文件大小（字节），非必填 | [optional] [default to undefined]

## Example

```typescript
import { ProofFileDTO } from './api';

const instance: ProofFileDTO = {
    fileName,
    fileUrl,
    fileSize,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

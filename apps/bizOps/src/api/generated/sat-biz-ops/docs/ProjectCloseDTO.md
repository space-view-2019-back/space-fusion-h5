# ProjectCloseDTO

项目关闭DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**projectId** | **string** | 项目ID，必填；待关闭项目的唯一标识 | [default to undefined]
**closeType** | **string** | 关闭类型，必填；2-转订单 3-关闭 | [default to undefined]
**transferAmount** | **number** | 转订单金额（万元），关闭类型为转订单时必填，最多2位小数 | [optional] [default to undefined]

## Example

```typescript
import { ProjectCloseDTO } from './api';

const instance: ProjectCloseDTO = {
    projectId,
    closeType,
    transferAmount,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

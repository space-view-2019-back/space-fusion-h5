# SaveUserSeqDTO

保存用户遥测序列请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**id** | **string** | 序列ID，新增时为空，更新时必填 | [optional] [default to undefined]
**name** | **string** | 序列名称 | [default to undefined]
**description** | **string** | 序列描述 | [optional] [default to undefined]
**insSeqDTOList** | [**Array&lt;UserInsSeqDTO&gt;**](UserInsSeqDTO.md) | 序列关联指令列表 | [default to undefined]
**add** | **boolean** | 是否新增标记 | [optional] [default to undefined]

## Example

```typescript
import { SaveUserSeqDTO } from './api';

const instance: SaveUserSeqDTO = {
    satelliteId,
    id,
    name,
    description,
    insSeqDTOList,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

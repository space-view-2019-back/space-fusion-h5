# AuthRangeCopyDto

复制授权信息请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 待复制的授权范围ID | [default to undefined]
**authName** | **string** | 复制后的授权名称 | [default to undefined]
**tarSatelliteIds** | **Array&lt;string&gt;** | 目标卫星ID集合 | [default to undefined]

## Example

```typescript
import { AuthRangeCopyDto } from './api';

const instance: AuthRangeCopyDto = {
    id,
    authName,
    tarSatelliteIds,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

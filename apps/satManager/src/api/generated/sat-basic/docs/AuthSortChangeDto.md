# AuthSortChangeDto

授权参数顺序调整请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**id** | **string** | 授权范围ID | [default to undefined]
**refIds** | **Array&lt;string&gt;** | 调整后的关联参数ID顺序 | [default to undefined]

## Example

```typescript
import { AuthSortChangeDto } from './api';

const instance: AuthSortChangeDto = {
    satelliteId,
    id,
    refIds,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

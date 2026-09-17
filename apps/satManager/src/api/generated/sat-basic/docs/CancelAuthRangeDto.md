# CancelAuthRangeDto

移除授权中某个参数请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**id** | **string** | 授权范围ID | [default to undefined]
**refId** | **string** | 待移除的关联参数ID | [default to undefined]

## Example

```typescript
import { CancelAuthRangeDto } from './api';

const instance: CancelAuthRangeDto = {
    satelliteId,
    id,
    refId,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

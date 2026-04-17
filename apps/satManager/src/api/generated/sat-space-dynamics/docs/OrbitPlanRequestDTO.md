# OrbitPlanRequestDTO


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [optional] [default to undefined]
**planType** | **string** |  | [optional] [default to undefined]
**autoPlanDuration** | **number** |  | [optional] [default to undefined]
**planConditions** | [**PlanConditions**](PlanConditions.md) |  | [optional] [default to undefined]

## Example

```typescript
import { OrbitPlanRequestDTO } from './api';

const instance: OrbitPlanRequestDTO = {
    satelliteId,
    planType,
    autoPlanDuration,
    planConditions,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

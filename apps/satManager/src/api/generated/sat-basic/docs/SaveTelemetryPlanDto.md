# SaveTelemetryPlanDto


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** |  | [optional] [default to undefined]
**satelliteId** | **string** |  | [default to undefined]
**receiveStationId** | **string** |  | [default to undefined]
**sendStationId** | **string** |  | [default to undefined]
**maxElevation** | **string** |  | [optional] [default to undefined]
**minElevation** | **string** |  | [optional] [default to undefined]
**scheduledStartTime** | **string** |  | [default to undefined]
**scheduledEndTime** | **string** |  | [default to undefined]
**detailList** | [**Array&lt;TaskPlanDetailVO&gt;**](TaskPlanDetailVO.md) |  | [optional] [default to undefined]
**caretakerUserId** | **string** |  | [optional] [default to undefined]
**mergeId** | **string** |  | [optional] [default to undefined]
**actualStartTime** | **string** |  | [optional] [default to undefined]
**actualEndTime** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { SaveTelemetryPlanDto } from './api';

const instance: SaveTelemetryPlanDto = {
    id,
    satelliteId,
    receiveStationId,
    sendStationId,
    maxElevation,
    minElevation,
    scheduledStartTime,
    scheduledEndTime,
    detailList,
    caretakerUserId,
    mergeId,
    actualStartTime,
    actualEndTime,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

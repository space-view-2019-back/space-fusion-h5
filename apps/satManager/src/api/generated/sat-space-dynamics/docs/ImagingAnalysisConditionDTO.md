# ImagingAnalysisConditionDTO

成像分析条件请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**key** | **string** | 前端target对应的唯一标识 | [optional] [default to undefined]
**satelliteId** | **string** | 卫星ID | [default to undefined]
**yawAngle** | **number** | 卫星侧摆角（度） | [optional] [default to undefined]
**target** | **string** | 成像目标点或目标区域的GeoJson | [default to undefined]
**scheduledStartTime** | **string** | 规划开始时间 | [default to undefined]
**scheduledEndTime** | **string** | 规划结束时间 | [default to undefined]

## Example

```typescript
import { ImagingAnalysisConditionDTO } from './api';

const instance: ImagingAnalysisConditionDTO = {
    key,
    satelliteId,
    yawAngle,
    target,
    scheduledStartTime,
    scheduledEndTime,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

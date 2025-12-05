# StationVisibilityAnalysisDTO

地面站可见性分析请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** | 卫星ID | [default to undefined]
**stations** | [**Array&lt;BStation&gt;**](BStation.md) | 可见性分析地面站列表 | [optional] [default to undefined]
**startTime** | **string** | 可见性分析开始时间 | [optional] [default to undefined]
**endTime** | **string** | 可见性分析结束时间 | [optional] [default to undefined]

## Example

```typescript
import { StationVisibilityAnalysisDTO } from './api';

const instance: StationVisibilityAnalysisDTO = {
    satelliteId,
    stations,
    startTime,
    endTime,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

# GnssPredictDTO

GNSS预测请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** | 卫星ID | [optional] [default to undefined]
**inputGnssDataMinutes** | **number** | 输入的GNSS数据时长（分钟） | [optional] [default to undefined]
**t0** | **string** | 预测起始时间 | [optional] [default to undefined]
**predictMinutes** | **number** | 预测时长（分钟） | [optional] [default to undefined]

## Example

```typescript
import { GnssPredictDTO } from './api';

const instance: GnssPredictDTO = {
    satelliteId,
    inputGnssDataMinutes,
    t0,
    predictMinutes,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

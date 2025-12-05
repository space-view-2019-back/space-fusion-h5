# SateFormationVo

卫星编队信息

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**obitStatus** | **string** | 轨道状态 | [optional] [default to undefined]
**distanceAB** | **number** | AB星间距（km） | [optional] [default to undefined]
**distanceAC** | **number** | AC星间距（km） | [optional] [default to undefined]
**distanceBC** | **number** | BC星间距（km） | [optional] [default to undefined]
**phaseBC** | **number** | BC相位间距（km） | [optional] [default to undefined]
**formation** | **boolean** | 构型状态 | [optional] [default to undefined]
**satelliteTime** | **string** | 卫星时间 | [optional] [default to undefined]

## Example

```typescript
import { SateFormationVo } from './api';

const instance: SateFormationVo = {
    obitStatus,
    distanceAB,
    distanceAC,
    distanceBC,
    phaseBC,
    formation,
    satelliteTime,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

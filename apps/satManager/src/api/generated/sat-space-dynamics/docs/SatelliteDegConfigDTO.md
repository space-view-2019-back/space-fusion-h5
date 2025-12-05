# SatelliteDegConfigDTO

卫星升交点赤经配置请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 配置ID | [optional] [default to undefined]
**satelliteId** | **string** | 卫星ID | [default to undefined]
**refSatelliteId** | **string** | 基准卫星ID | [optional] [default to undefined]
**virtualRefSatelliteId** | **string** | 虚拟基准卫星ID | [optional] [default to undefined]
**refRelativeDeg** | **number** | 与基准星标称相位差（度） | [optional] [default to undefined]
**relativeLowerDeg** | **number** | 相对相位下边界（度） | [optional] [default to undefined]
**relativeUpperDeg** | **number** | 相对相位上边界（度） | [optional] [default to undefined]
**refRelativeRaanDeg** | **number** | 与基准星标称RAAN差（度） | [optional] [default to undefined]
**relativeRaanLowerDeg** | **number** | 相对RAAN下边界（度） | [optional] [default to undefined]
**relativeRaanUpperDeg** | **number** | 相对RAAN上边界（度） | [optional] [default to undefined]

## Example

```typescript
import { SatelliteDegConfigDTO } from './api';

const instance: SatelliteDegConfigDTO = {
    id,
    satelliteId,
    refSatelliteId,
    virtualRefSatelliteId,
    refRelativeDeg,
    relativeLowerDeg,
    relativeUpperDeg,
    refRelativeRaanDeg,
    relativeRaanLowerDeg,
    relativeRaanUpperDeg,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

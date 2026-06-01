# SatelliteDegConfigDTO

卫星升交点赤经配置请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 配置ID | [optional] [default to undefined]
**satelliteId** | **string** | 卫星ID | [default to undefined]
**refSatelliteId** | **string** | 基准卫星ID | [optional] [default to undefined]
**enableFlag** | **boolean** | 启用标志 | [default to undefined]
**virtualRefSatelliteId** | **string** | 虚拟基准卫星ID | [optional] [default to undefined]
**refRelativeDeg** | **number** | 与基准星标称相位差（度） | [optional] [default to undefined]
**relativeLowerDeg** | **number** | 相对相位下边界（度） | [optional] [default to undefined]
**relativeUpperDeg** | **number** | 相对相位上边界（度） | [optional] [default to undefined]
**refRelativeRaanDeg** | **number** | 与基准星标称RAAN差（度） | [optional] [default to undefined]
**relativeRaanLowerDeg** | **number** | 相对RAAN下边界（度） | [optional] [default to undefined]
**relativeRaanUpperDeg** | **number** | 相对RAAN上边界（度） | [optional] [default to undefined]
**orbitHeightThreshold** | **number** | 轨道高度阈值km | [optional] [default to undefined]
**localTimeDnUpper** | [**LocalTime**](LocalTime.md) |  | [optional] [default to undefined]
**localTimeDnDown** | [**LocalTime**](LocalTime.md) |  | [optional] [default to undefined]
**orbitAvgHeightUpper** | **number** | 轨道平均高度上边界 | [optional] [default to undefined]
**orbitAvgHeightLower** | **number** | 轨道平均高度下边界 | [optional] [default to undefined]
**orbitApogeeHeightUpper** | **number** | 轨道近地点高度上边界 | [optional] [default to undefined]
**orbitApogeeHeightLower** | **number** | 轨道近地点高度下边界 | [optional] [default to undefined]
**orbitEccentricityUpper** | **number** | 轨道偏心率上边界 | [optional] [default to undefined]
**orbitEccentricityLower** | **number** | 轨道偏心率下边界 | [optional] [default to undefined]
**orbitArgLatitudeAngleUpper** | **number** | 轨道近地点幅角上边界 | [optional] [default to undefined]
**orbitArgLatitudeAngleLower** | **number** | 轨道近地点幅角下边界 | [optional] [default to undefined]
**orbitInclinationAngleUpper** | **number** | 轨道倾角上边界 | [optional] [default to undefined]
**orbitInclinationAngleLower** | **number** | 轨道倾角下边界 | [optional] [default to undefined]

## Example

```typescript
import { SatelliteDegConfigDTO } from './api';

const instance: SatelliteDegConfigDTO = {
    id,
    satelliteId,
    refSatelliteId,
    enableFlag,
    virtualRefSatelliteId,
    refRelativeDeg,
    relativeLowerDeg,
    relativeUpperDeg,
    refRelativeRaanDeg,
    relativeRaanLowerDeg,
    relativeRaanUpperDeg,
    orbitHeightThreshold,
    localTimeDnUpper,
    localTimeDnDown,
    orbitAvgHeightUpper,
    orbitAvgHeightLower,
    orbitApogeeHeightUpper,
    orbitApogeeHeightLower,
    orbitEccentricityUpper,
    orbitEccentricityLower,
    orbitArgLatitudeAngleUpper,
    orbitArgLatitudeAngleLower,
    orbitInclinationAngleUpper,
    orbitInclinationAngleLower,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

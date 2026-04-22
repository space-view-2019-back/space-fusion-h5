# BasicSatelliteDetail


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteName** | **string** |  | [optional] [default to undefined]
**satelliteId** | **string** |  | [optional] [default to undefined]
**catalogNumber** | **string** |  | [optional] [default to undefined]
**epoch** | **string** |  | [optional] [default to undefined]
**updateTime** | **string** |  | [optional] [default to undefined]
**confirmTime** | **string** |  | [optional] [default to undefined]
**autoCalc** | **boolean** |  | [optional] [default to undefined]
**meanOrbit** | [**BAlnesMeanOrbit**](BAlnesMeanOrbit.md) |  | [optional] [default to undefined]
**refRaan** | **number** |  | [optional] [default to undefined]
**refArgOfLat** | **number** |  | [optional] [default to undefined]
**planConfig** | [**OrbitControlPlanConfig**](OrbitControlPlanConfig.md) |  | [optional] [default to undefined]
**orbitControlConfig** | [**OrbitControlConfig**](OrbitControlConfig.md) |  | [optional] [default to undefined]

## Example

```typescript
import { BasicSatelliteDetail } from './api';

const instance: BasicSatelliteDetail = {
    satelliteName,
    satelliteId,
    catalogNumber,
    epoch,
    updateTime,
    confirmTime,
    autoCalc,
    meanOrbit,
    refRaan,
    refArgOfLat,
    planConfig,
    orbitControlConfig,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

# SatelliteCtlDeployDTO


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**basicSatelliteId** | **string** |  | [optional] [default to undefined]
**localSatelliteId** | **string** |  | [optional] [default to undefined]
**deltaRAANRef** | **number** |  | [optional] [default to undefined]
**deltaArgOfLatRef** | **number** |  | [optional] [default to undefined]
**planControlConfig** | [**OrbitControlPlanConfig**](OrbitControlPlanConfig.md) |  | [default to undefined]
**orbitControlConfig** | [**OrbitControlConfig**](OrbitControlConfig.md) |  | [default to undefined]
**factoryParameters** | [**FactoryParameters**](FactoryParameters.md) |  | [default to undefined]
**orbitCtlId** | **string** |  | [optional] [default to undefined]
**stationId** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { SatelliteCtlDeployDTO } from './api';

const instance: SatelliteCtlDeployDTO = {
    basicSatelliteId,
    localSatelliteId,
    deltaRAANRef,
    deltaArgOfLatRef,
    planControlConfig,
    orbitControlConfig,
    factoryParameters,
    orbitCtlId,
    stationId,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

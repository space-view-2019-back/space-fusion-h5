# SatelliteManualDeployDTO


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**deltaRAANRef** | **number** |  | [default to undefined]
**deltaArgOfLatRef** | **number** |  | [default to undefined]
**localControlConfig** | [**OrbitControlPlanConfig**](OrbitControlPlanConfig.md) |  | [default to undefined]
**orbitControlConfig** | [**OrbitControlConfig**](OrbitControlConfig.md) |  | [default to undefined]
**basicOrbit** | [**BAlnesMeanOrbit**](BAlnesMeanOrbit.md) |  | [default to undefined]
**localOrbit** | [**BAlnesMeanOrbit**](BAlnesMeanOrbit.md) |  | [default to undefined]

## Example

```typescript
import { SatelliteManualDeployDTO } from './api';

const instance: SatelliteManualDeployDTO = {
    deltaRAANRef,
    deltaArgOfLatRef,
    localControlConfig,
    orbitControlConfig,
    basicOrbit,
    localOrbit,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

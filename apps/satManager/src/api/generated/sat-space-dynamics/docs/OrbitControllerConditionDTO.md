# OrbitControllerConditionDTO


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**basicOrbit** | [**BAlnesMeanOrbit**](BAlnesMeanOrbit.md) |  | [optional] [default to undefined]
**localOrbit** | [**BAlnesMeanOrbit**](BAlnesMeanOrbit.md) |  | [optional] [default to undefined]
**ctlDeployDTO** | [**SatelliteCtlDeployDTO**](SatelliteCtlDeployDTO.md) |  | [optional] [default to undefined]
**calculationResult** | [**CalculationResult**](CalculationResult.md) |  | [optional] [default to undefined]
**fureq13OrbitControlResult** | [**FUREQ13OrbitControlResultDTO**](FUREQ13OrbitControlResultDTO.md) |  | [optional] [default to undefined]

## Example

```typescript
import { OrbitControllerConditionDTO } from './api';

const instance: OrbitControllerConditionDTO = {
    basicOrbit,
    localOrbit,
    ctlDeployDTO,
    calculationResult,
    fureq13OrbitControlResult,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

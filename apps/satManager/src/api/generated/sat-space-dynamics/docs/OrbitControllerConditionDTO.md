# OrbitControllerConditionDTO


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**basicOrbit** | [**BAlnesMeanOrbit**](BAlnesMeanOrbit.md) |  | [optional] [default to undefined]
**localOrbit** | [**BAlnesMeanOrbit**](BAlnesMeanOrbit.md) |  | [optional] [default to undefined]
**ctlDeployDTO** | [**SatelliteCtlDeployDTO**](SatelliteCtlDeployDTO.md) |  | [optional] [default to undefined]
**calculationResult** | [**CalculationResult**](CalculationResult.md) |  | [optional] [default to undefined]
**fureq9OrbitRaisingResult** | [**FUREQ9OrbitRaiseTimeResult**](FUREQ9OrbitRaiseTimeResult.md) |  | [optional] [default to undefined]

## Example

```typescript
import { OrbitControllerConditionDTO } from './api';

const instance: OrbitControllerConditionDTO = {
    basicOrbit,
    localOrbit,
    ctlDeployDTO,
    calculationResult,
    fureq9OrbitRaisingResult,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

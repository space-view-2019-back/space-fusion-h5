# BParam

## Properties

| Name                      | Type                                    | Description | Notes                             |
| ------------------------- | --------------------------------------- | ----------- | --------------------------------- |
| **id**                    | **string**                              |             | [optional] [default to undefined] |
| **paraCode**              | **string**                              |             | [optional] [default to undefined] |
| **paraName**              | **string**                              |             | [optional] [default to undefined] |
| **paraLen**               | **number**                              |             | [optional] [default to undefined] |
| **paraOffset**            | **number**                              |             | [optional] [default to undefined] |
| **paraMask**              | **string**                              |             | [optional] [default to undefined] |
| **paraMaskBytes**         | **string**                              |             | [optional] [default to undefined] |
| **procDesc**              | **string**                              |             | [optional] [default to undefined] |
| **procId**                | **string**                              |             | [optional] [default to undefined] |
| **updateTime**            | **number**                              |             | [optional] [default to undefined] |
| **paraUnit**              | **string**                              |             | [optional] [default to undefined] |
| **minValue**              | **number**                              |             | [optional] [default to undefined] |
| **maxValue**              | **number**                              |             | [optional] [default to undefined] |
| **satelliteId**           | **string**                              |             | [optional] [default to undefined] |
| **isCompareWithPrevious** | **boolean**                             |             | [optional] [default to undefined] |
| **pkgId**                 | **string**                              |             | [optional] [default to undefined] |
| **paramType**             | **string**                              |             | [optional] [default to undefined] |
| **categoryType**          | **string**                              |             | [optional] [default to undefined] |
| **bitStart**              | **number**                              |             | [optional] [default to undefined] |
| **bitEnd**                | **number**                              |             | [optional] [default to undefined] |
| **maskedRightShiftNum**   | **number**                              |             | [optional] [default to undefined] |
| **descriptionMap**        | **{ [key: string]: string; }**          |             | [optional] [default to undefined] |
| **needMask**              | **boolean**                             |             | [optional] [default to undefined] |
| **functionConfig**        | [**FunctionConfig**](FunctionConfig.md) |             | [optional] [default to undefined] |
| **temperature**           | [**BTemperature**](BTemperature.md)     |             | [optional] [default to undefined] |
| **curve**                 | [**BCurve**](BCurve.md)                 |             | [optional] [default to undefined] |

## Example

```typescript
import { BParam } from './api'

const instance: BParam = {
  id,
  paraCode,
  paraName,
  paraLen,
  paraOffset,
  paraMask,
  paraMaskBytes,
  procDesc,
  procId,
  updateTime,
  paraUnit,
  minValue,
  maxValue,
  satelliteId,
  isCompareWithPrevious,
  pkgId,
  paramType,
  categoryType,
  bitStart,
  bitEnd,
  maskedRightShiftNum,
  descriptionMap,
  needMask,
  functionConfig,
  temperature,
  curve,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

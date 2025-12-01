# BParamData

## Properties

| Name                       | Type                    | Description | Notes                             |
| -------------------------- | ----------------------- | ----------- | --------------------------------- |
| **rawValue**               | **string**              |             | [optional] [default to undefined] |
| **paramValue**             | **number**              |             | [optional] [default to undefined] |
| **paramValueDetail**       | **string**              |             | [optional] [default to undefined] |
| **delayFlag**              | **boolean**             |             | [optional] [default to undefined] |
| **errorFlag**              | **number**              |             | [optional] [default to undefined] |
| **satelliteTime**          | **string**              |             | [optional] [default to undefined] |
| **correctedSatelliteTime** | **string**              |             | [optional] [default to undefined] |
| **insertTime**             | **string**              |             | [optional] [default to undefined] |
| **paramId**                | **string**              |             | [optional] [default to undefined] |
| **satelliteId**            | **string**              |             | [optional] [default to undefined] |
| **taskId**                 | **string**              |             | [optional] [default to undefined] |
| **packageId**              | **string**              |             | [optional] [default to undefined] |
| **param**                  | [**BParam**](BParam.md) |             | [optional] [default to undefined] |
| **paraName**               | **string**              |             | [optional] [default to undefined] |
| **paraCode**               | **string**              |             | [optional] [default to undefined] |
| **error**                  | **boolean**             |             | [optional] [default to undefined] |

## Example

```typescript
import { BParamData } from './api'

const instance: BParamData = {
  rawValue,
  paramValue,
  paramValueDetail,
  delayFlag,
  errorFlag,
  satelliteTime,
  correctedSatelliteTime,
  insertTime,
  paramId,
  satelliteId,
  taskId,
  packageId,
  param,
  paraName,
  paraCode,
  error,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

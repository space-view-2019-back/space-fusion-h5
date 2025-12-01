# BConstellation

## Properties

| Name                  | Type                                         | Description | Notes                             |
| --------------------- | -------------------------------------------- | ----------- | --------------------------------- |
| **id**                | **string**                                   |             | [optional] [default to undefined] |
| **constellationName** | **string**                                   |             | [optional] [default to undefined] |
| **constellationDesc** | **string**                                   |             | [optional] [default to undefined] |
| **satelliteList**     | [**Array&lt;BSatellite&gt;**](BSatellite.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { BConstellation } from './api'

const instance: BConstellation = {
  id,
  constellationName,
  constellationDesc,
  satelliteList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

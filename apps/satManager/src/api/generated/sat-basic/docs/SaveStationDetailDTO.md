# SaveStationDetailDTO

## Properties

| Name                    | Type       | Description | Notes                             |
| ----------------------- | ---------- | ----------- | --------------------------------- |
| **minElevation**        | **number** |             | [default to undefined]            |
| **maxElevation**        | **number** |             | [default to undefined]            |
| **frequencyChannel**    | **string** |             | [default to undefined]            |
| **\_function**          | **string** |             | [default to undefined]            |
| **eirp**                | **number** |             | [optional] [default to undefined] |
| **receiverSensitivity** | **number** |             | [optional] [default to undefined] |
| **antennaGain**         | **number** |             | [optional] [default to undefined] |
| **gperT**               | **number** |             | [optional] [default to undefined] |

## Example

```typescript
import { SaveStationDetailDTO } from './api'

const instance: SaveStationDetailDTO = {
  minElevation,
  maxElevation,
  frequencyChannel,
  _function,
  eirp,
  receiverSensitivity,
  antennaGain,
  gperT,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

# SaveStationDTO

## Properties

| Name                | Type                                                             | Description | Notes                             |
| ------------------- | ---------------------------------------------------------------- | ----------- | --------------------------------- |
| **id**              | **string**                                                       |             | [optional] [default to undefined] |
| **name**            | **string**                                                       |             | [default to undefined]            |
| **providerId**      | **string**                                                       |             | [default to undefined]            |
| **labelColor**      | **string**                                                       |             | [optional] [default to undefined] |
| **pointColor**      | **string**                                                       |             | [optional] [default to undefined] |
| **longitude**       | **number**                                                       |             | [default to undefined]            |
| **latitude**        | **number**                                                       |             | [default to undefined]            |
| **altitude**        | **number**                                                       |             | [default to undefined]            |
| **antennaAperture** | **number**                                                       |             | [default to undefined]            |
| **manager**         | **string**                                                       |             | [optional] [default to undefined] |
| **managerMobile**   | **string**                                                       |             | [optional] [default to undefined] |
| **description**     | **string**                                                       |             | [optional] [default to undefined] |
| **bitMark**         | **string**                                                       |             | [default to undefined]            |
| **stationDetails**  | [**Array&lt;SaveStationDetailDTO&gt;**](SaveStationDetailDTO.md) |             | [default to undefined]            |

## Example

```typescript
import { SaveStationDTO } from './api'

const instance: SaveStationDTO = {
  id,
  name,
  providerId,
  labelColor,
  pointColor,
  longitude,
  latitude,
  altitude,
  antennaAperture,
  manager,
  managerMobile,
  description,
  bitMark,
  stationDetails,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

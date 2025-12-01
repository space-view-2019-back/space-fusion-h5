# BStation

## Properties

| Name                   | Type                                                 | Description | Notes                             |
| ---------------------- | ---------------------------------------------------- | ----------- | --------------------------------- |
| **id**                 | **string**                                           |             | [optional] [default to undefined] |
| **name**               | **string**                                           |             | [optional] [default to undefined] |
| **enName**             | **string**                                           |             | [optional] [default to undefined] |
| **providerId**         | **string**                                           |             | [optional] [default to undefined] |
| **labelColor**         | **string**                                           |             | [optional] [default to undefined] |
| **pointColor**         | **string**                                           |             | [optional] [default to undefined] |
| **longitude**          | **number**                                           |             | [optional] [default to undefined] |
| **latitude**           | **number**                                           |             | [optional] [default to undefined] |
| **altitude**           | **number**                                           |             | [optional] [default to undefined] |
| **antennaAperture**    | **number**                                           |             | [optional] [default to undefined] |
| **manager**            | **string**                                           |             | [optional] [default to undefined] |
| **managerMobile**      | **string**                                           |             | [optional] [default to undefined] |
| **status**             | **boolean**                                          |             | [optional] [default to undefined] |
| **description**        | **string**                                           |             | [optional] [default to undefined] |
| **bitMark**            | **string**                                           |             | [optional] [default to undefined] |
| **isPassing**          | **boolean**                                          |             | [optional] [default to undefined] |
| **currentElevation**   | **number**                                           |             | [optional] [default to undefined] |
| **needStationDetails** | **boolean**                                          |             | [optional] [default to undefined] |
| **stationDetails**     | [**Array&lt;RStationDetail&gt;**](RStationDetail.md) |             | [optional] [default to undefined] |
| **provider**           | [**BProvider**](BProvider.md)                        |             | [optional] [default to undefined] |
| **minElevation**       | **number**                                           |             | [optional] [default to undefined] |
| **frequencyChannels**  | **Set&lt;string&gt;**                                |             | [optional] [default to undefined] |
| **functions**          | **Set&lt;string&gt;**                                |             | [optional] [default to undefined] |
| **maxElevation**       | **number**                                           |             | [optional] [default to undefined] |
| **taskType**           | **string**                                           |             | [optional] [default to undefined] |
| **connectionStatus**   | **boolean**                                          |             | [optional] [default to undefined] |
| **linkStatus**         | **boolean**                                          |             | [optional] [default to undefined] |
| **providerName**       | **string**                                           |             | [optional] [default to undefined] |
| **providerIdList**     | **Array&lt;string&gt;**                              |             | [optional] [default to undefined] |

## Example

```typescript
import { BStation } from './api'

const instance: BStation = {
  id,
  name,
  enName,
  providerId,
  labelColor,
  pointColor,
  longitude,
  latitude,
  altitude,
  antennaAperture,
  manager,
  managerMobile,
  status,
  description,
  bitMark,
  isPassing,
  currentElevation,
  needStationDetails,
  stationDetails,
  provider,
  minElevation,
  frequencyChannels,
  functions,
  maxElevation,
  taskType,
  connectionStatus,
  linkStatus,
  providerName,
  providerIdList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

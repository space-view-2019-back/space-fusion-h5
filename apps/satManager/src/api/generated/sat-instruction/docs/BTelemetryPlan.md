# BTelemetryPlan

## Properties

| Name                     | Type                                                                       | Description | Notes                             |
| ------------------------ | -------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **id**                   | **string**                                                                 |             | [optional] [default to undefined] |
| **code**                 | **string**                                                                 |             | [optional] [default to undefined] |
| **receiveStationId**     | **string**                                                                 |             | [optional] [default to undefined] |
| **sendStationId**        | **string**                                                                 |             | [optional] [default to undefined] |
| **scheduledStartTime**   | **string**                                                                 |             | [optional] [default to undefined] |
| **scheduledEndTime**     | **string**                                                                 |             | [optional] [default to undefined] |
| **actualStartTime**      | **string**                                                                 |             | [optional] [default to undefined] |
| **actualEndTime**        | **string**                                                                 |             | [optional] [default to undefined] |
| **maxElevation**         | **string**                                                                 |             | [optional] [default to undefined] |
| **minElevation**         | **string**                                                                 |             | [optional] [default to undefined] |
| **caretakerUserId**      | **string**                                                                 |             | [optional] [default to undefined] |
| **updateTime**           | **string**                                                                 |             | [optional] [default to undefined] |
| **satelliteId**          | **string**                                                                 |             | [optional] [default to undefined] |
| **isAutoAdd**            | **boolean**                                                                |             | [optional] [default to undefined] |
| **isTest**               | **boolean**                                                                |             | [optional] [default to undefined] |
| **status**               | **string**                                                                 |             | [optional] [default to undefined] |
| **planType**             | **number**                                                                 |             | [optional] [default to undefined] |
| **description**          | **string**                                                                 |             | [optional] [default to undefined] |
| **datFilePath**          | **string**                                                                 |             | [optional] [default to undefined] |
| **datFileSize**          | **number**                                                                 |             | [optional] [default to undefined] |
| **datFileParseFlag**     | **number**                                                                 |             | [optional] [default to undefined] |
| **errorLog**             | **string**                                                                 |             | [optional] [default to undefined] |
| **dutyLog**              | **string**                                                                 |             | [optional] [default to undefined] |
| **uploadFlag**           | **boolean**                                                                |             | [optional] [default to undefined] |
| **periodNum**            | **number**                                                                 |             | [optional] [default to undefined] |
| **satellite**            | [**BSatellite**](BSatellite.md)                                            |             | [optional] [default to undefined] |
| **hasError**             | **boolean**                                                                |             | [optional] [default to undefined] |
| **caretakerUser**        | [**UserBasicInfoVo**](UserBasicInfoVo.md)                                  |             | [optional] [default to undefined] |
| **caretakerUserName**    | **string**                                                                 |             | [optional] [default to undefined] |
| **receiveStation**       | [**BStation**](BStation.md)                                                |             | [optional] [default to undefined] |
| **sendStation**          | [**BStation**](BStation.md)                                                |             | [optional] [default to undefined] |
| **instructionListCount** | **number**                                                                 |             | [optional] [default to undefined] |
| **instructionList**      | [**Array&lt;RTelemetryPlanInstruction&gt;**](RTelemetryPlanInstruction.md) |             | [optional] [default to undefined] |
| **qualityScore**         | **number**                                                                 |             | [optional] [default to undefined] |
| **dingTalkLogListCount** | **number**                                                                 |             | [optional] [default to undefined] |
| **planLogListCount**     | **number**                                                                 |             | [optional] [default to undefined] |
| **passType**             | **number**                                                                 |             | [optional] [default to undefined] |
| **taskType**             | **string**                                                                 |             | [optional] [default to undefined] |
| **timeType**             | **number**                                                                 |             | [optional] [default to undefined] |
| **providerId**           | **string**                                                                 |             | [optional] [default to undefined] |
| **timeRange**            | **Array&lt;string&gt;**                                                    |             | [optional] [default to undefined] |
| **provider**             | [**BProvider**](BProvider.md)                                              |             | [optional] [default to undefined] |
| **mergeDetail**          | **string**                                                                 |             | [optional] [default to undefined] |
| **stationInfo**          | **string**                                                                 |             | [optional] [default to undefined] |
| **mergeIds**             | **Array&lt;string&gt;**                                                    |             | [optional] [default to undefined] |
| **betweenMinutes**       | **string**                                                                 |             | [optional] [default to undefined] |

## Example

```typescript
import { BTelemetryPlan } from './api'

const instance: BTelemetryPlan = {
  id,
  code,
  receiveStationId,
  sendStationId,
  scheduledStartTime,
  scheduledEndTime,
  actualStartTime,
  actualEndTime,
  maxElevation,
  minElevation,
  caretakerUserId,
  updateTime,
  satelliteId,
  isAutoAdd,
  isTest,
  status,
  planType,
  description,
  datFilePath,
  datFileSize,
  datFileParseFlag,
  errorLog,
  dutyLog,
  uploadFlag,
  periodNum,
  satellite,
  hasError,
  caretakerUser,
  caretakerUserName,
  receiveStation,
  sendStation,
  instructionListCount,
  instructionList,
  qualityScore,
  dingTalkLogListCount,
  planLogListCount,
  passType,
  taskType,
  timeType,
  providerId,
  timeRange,
  provider,
  mergeDetail,
  stationInfo,
  mergeIds,
  betweenMinutes,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

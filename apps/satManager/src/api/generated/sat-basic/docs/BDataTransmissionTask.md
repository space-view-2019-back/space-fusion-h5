# BDataTransmissionTask

## Properties

| Name                            | Type                                                                       | Description | Notes                             |
| ------------------------------- | -------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **id**                          | **string**                                                                 |             | [optional] [default to undefined] |
| **code**                        | **string**                                                                 |             | [optional] [default to undefined] |
| **scheduledStartTime**          | **string**                                                                 |             | [optional] [default to undefined] |
| **scheduledEndTime**            | **string**                                                                 |             | [optional] [default to undefined] |
| **scheduledDuration**           | **number**                                                                 |             | [optional] [default to undefined] |
| **maxElevation**                | **number**                                                                 |             | [optional] [default to undefined] |
| **minElevation**                | **number**                                                                 |             | [optional] [default to undefined] |
| **instructionConfig**           | **string**                                                                 |             | [optional] [default to undefined] |
| **instructionTemplateId**       | **string**                                                                 |             | [optional] [default to undefined] |
| **description**                 | **string**                                                                 |             | [optional] [default to undefined] |
| **datFilePath**                 | **string**                                                                 |             | [optional] [default to undefined] |
| **datFileSize**                 | **string**                                                                 |             | [optional] [default to undefined] |
| **datFileFrameStartAddress**    | **string**                                                                 |             | [optional] [default to undefined] |
| **datFileFrameEndAddress**      | **string**                                                                 |             | [optional] [default to undefined] |
| **datFileQuality**              | **number**                                                                 |             | [optional] [default to undefined] |
| **datFileQualityDetail**        | **string**                                                                 |             | [optional] [default to undefined] |
| **virtualChannelDataPushFlag**  | **string**                                                                 |             | [optional] [default to undefined] |
| **instructionSendFlag**         | **number**                                                                 |             | [optional] [default to undefined] |
| **datFileParseFlag**            | **number**                                                                 |             | [optional] [default to undefined] |
| **telemetryPlanId**             | **string**                                                                 |             | [optional] [default to undefined] |
| **stationId**                   | **string**                                                                 |             | [optional] [default to undefined] |
| **satelliteId**                 | **string**                                                                 |             | [optional] [default to undefined] |
| **imagingTaskIds**              | **string**                                                                 |             | [optional] [default to undefined] |
| **actualStartTime**             | **string**                                                                 |             | [optional] [default to undefined] |
| **actualEndTime**               | **string**                                                                 |             | [optional] [default to undefined] |
| **actualDuration**              | **number**                                                                 |             | [optional] [default to undefined] |
| **createTime**                  | **string**                                                                 |             | [optional] [default to undefined] |
| **updateTime**                  | **string**                                                                 |             | [optional] [default to undefined] |
| **dutyLog**                     | **string**                                                                 |             | [optional] [default to undefined] |
| **codeRate**                    | **number**                                                                 |             | [optional] [default to undefined] |
| **virtualChannelQualityDetail** | **string**                                                                 |             | [optional] [default to undefined] |
| **periodNum**                   | **number**                                                                 |             | [optional] [default to undefined] |
| **isTest**                      | **boolean**                                                                |             | [optional] [default to undefined] |
| **status**                      | **number**                                                                 |             | [optional] [default to undefined] |
| **satellite**                   | [**BSatellite**](BSatellite.md)                                            |             | [optional] [default to undefined] |
| **station**                     | [**BStation**](BStation.md)                                                |             | [optional] [default to undefined] |
| **telemetryPlan**               | [**BTelemetryPlan**](BTelemetryPlan.md)                                    |             | [optional] [default to undefined] |
| **provider**                    | [**BProvider**](BProvider.md)                                              |             | [optional] [default to undefined] |
| **instructionTemplateName**     | **string**                                                                 |             | [optional] [default to undefined] |
| **taskType**                    | **number**                                                                 |             | [optional] [default to undefined] |
| **planInstructions**            | [**Array&lt;RTelemetryPlanInstruction&gt;**](RTelemetryPlanInstruction.md) |             | [optional] [default to undefined] |
| **taskDataList**                | [**Array&lt;BTaskData&gt;**](BTaskData.md)                                 |             | [optional] [default to undefined] |
| **receiveStation**              | **string**                                                                 |             | [optional] [default to undefined] |

## Example

```typescript
import { BDataTransmissionTask } from './api'

const instance: BDataTransmissionTask = {
  id,
  code,
  scheduledStartTime,
  scheduledEndTime,
  scheduledDuration,
  maxElevation,
  minElevation,
  instructionConfig,
  instructionTemplateId,
  description,
  datFilePath,
  datFileSize,
  datFileFrameStartAddress,
  datFileFrameEndAddress,
  datFileQuality,
  datFileQualityDetail,
  virtualChannelDataPushFlag,
  instructionSendFlag,
  datFileParseFlag,
  telemetryPlanId,
  stationId,
  satelliteId,
  imagingTaskIds,
  actualStartTime,
  actualEndTime,
  actualDuration,
  createTime,
  updateTime,
  dutyLog,
  codeRate,
  virtualChannelQualityDetail,
  periodNum,
  isTest,
  status,
  satellite,
  station,
  telemetryPlan,
  provider,
  instructionTemplateName,
  taskType,
  planInstructions,
  taskDataList,
  receiveStation,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

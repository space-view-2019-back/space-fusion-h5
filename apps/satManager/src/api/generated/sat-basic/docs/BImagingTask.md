# BImagingTask

## Properties

| Name                        | Type                                    | Description | Notes                             |
| --------------------------- | --------------------------------------- | ----------- | --------------------------------- |
| **id**                      | **string**                              |             | [optional] [default to undefined] |
| **type**                    | **string**                              |             | [optional] [default to undefined] |
| **code**                    | **string**                              |             | [optional] [default to undefined] |
| **demandId**                | **string**                              |             | [optional] [default to undefined] |
| **scheduledStartTime**      | **string**                              |             | [optional] [default to undefined] |
| **scheduledEndTime**        | **string**                              |             | [optional] [default to undefined] |
| **actualStartTime**         | **string**                              |             | [optional] [default to undefined] |
| **actualEndTime**           | **string**                              |             | [optional] [default to undefined] |
| **description**             | **string**                              |             | [optional] [default to undefined] |
| **templateId**              | **string**                              |             | [optional] [default to undefined] |
| **templateConfig**          | **string**                              |             | [optional] [default to undefined] |
| **telemetryPlanId**         | **string**                              |             | [optional] [default to undefined] |
| **instructionFlag**         | **number**                              |             | [optional] [default to undefined] |
| **satelliteId**             | **string**                              |             | [optional] [default to undefined] |
| **updateTime**              | **string**                              |             | [optional] [default to undefined] |
| **createTime**              | **string**                              |             | [optional] [default to undefined] |
| **rollAngle**               | **number**                              |             | [optional] [default to undefined] |
| **headingAngle**            | **number**                              |             | [optional] [default to undefined] |
| **pitchAngle**              | **number**                              |             | [optional] [default to undefined] |
| **dataTransmissionTaskIds** | **string**                              |             | [optional] [default to undefined] |
| **periodNum**               | **number**                              |             | [optional] [default to undefined] |
| **telemetryPlan**           | [**BTelemetryPlan**](BTelemetryPlan.md) |             | [optional] [default to undefined] |
| **satellite**               | [**BSatellite**](BSatellite.md)         |             | [optional] [default to undefined] |
| **templateName**            | **string**                              |             | [optional] [default to undefined] |

## Example

```typescript
import { BImagingTask } from './api'

const instance: BImagingTask = {
  id,
  type,
  code,
  demandId,
  scheduledStartTime,
  scheduledEndTime,
  actualStartTime,
  actualEndTime,
  description,
  templateId,
  templateConfig,
  telemetryPlanId,
  instructionFlag,
  satelliteId,
  updateTime,
  createTime,
  rollAngle,
  headingAngle,
  pitchAngle,
  dataTransmissionTaskIds,
  periodNum,
  telemetryPlan,
  satellite,
  templateName,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

# DataTransmissionTaskEditVO

## Properties

| Name                     | Type                                                          | Description | Notes                             |
| ------------------------ | ------------------------------------------------------------- | ----------- | --------------------------------- |
| **presetId**             | **string**                                                    |             | [optional] [default to undefined] |
| **dataTransmissionTask** | [**BDataTransmissionTask**](BDataTransmissionTask.md)         |             | [optional] [default to undefined] |
| **isNeedInstruction**    | **boolean**                                                   |             | [optional] [default to undefined] |
| **instructionTemplate**  | [**BInstructionTemplate**](BInstructionTemplate.md)           |             | [optional] [default to undefined] |
| **templateOptions**      | **{ [key: string]: string; }**                                |             | [optional] [default to undefined] |
| **page**                 | [**PageBDataTransmissionTask**](PageBDataTransmissionTask.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { DataTransmissionTaskEditVO } from './api'

const instance: DataTransmissionTaskEditVO = {
  presetId,
  dataTransmissionTask,
  isNeedInstruction,
  instructionTemplate,
  templateOptions,
  page,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

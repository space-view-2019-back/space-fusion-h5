# ImagingTaskEditVO

## Properties

| Name                    | Type                                                | Description | Notes                             |
| ----------------------- | --------------------------------------------------- | ----------- | --------------------------------- |
| **presetId**            | **string**                                          |             | [optional] [default to undefined] |
| **imagingTask**         | [**BImagingTask**](BImagingTask.md)                 |             | [optional] [default to undefined] |
| **isNeedInstruction**   | **boolean**                                         |             | [optional] [default to undefined] |
| **templateOptions**     | **{ [key: string]: string; }**                      |             | [optional] [default to undefined] |
| **instructionTemplate** | [**BInstructionTemplate**](BInstructionTemplate.md) |             | [optional] [default to undefined] |
| **page**                | [**PageBImagingTask**](PageBImagingTask.md)         |             | [optional] [default to undefined] |

## Example

```typescript
import { ImagingTaskEditVO } from './api'

const instance: ImagingTaskEditVO = {
  presetId,
  imagingTask,
  isNeedInstruction,
  templateOptions,
  instructionTemplate,
  page,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

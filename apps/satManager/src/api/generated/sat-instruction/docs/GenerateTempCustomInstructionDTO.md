# GenerateTempCustomInstructionDTO

## Properties

| Name                    | Type                                                | Description | Notes                             |
| ----------------------- | --------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**         | **string**                                          |             | [default to undefined]            |
| **instructionTemplate** | [**BInstructionTemplate**](BInstructionTemplate.md) |             | [default to undefined]            |
| **startTime**           | **string**                                          |             | [default to undefined]            |
| **endTime**             | **string**                                          |             | [default to undefined]            |
| **idSelectedOptionMap** | **{ [key: string]: string; }**                      |             | [optional] [default to undefined] |
| **applicationId**       | **string**                                          |             | [optional] [default to undefined] |

## Example

```typescript
import { GenerateTempCustomInstructionDTO } from './api'

const instance: GenerateTempCustomInstructionDTO = {
  satelliteId,
  instructionTemplate,
  startTime,
  endTime,
  idSelectedOptionMap,
  applicationId,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

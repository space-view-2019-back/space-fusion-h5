# SendEfTemplateRequestDtlDto

## Properties

| Name                  | Type                           | Description | Notes                             |
| --------------------- | ------------------------------ | ----------- | --------------------------------- |
| **templateId**        | **string**                     |             | [default to undefined]            |
| **startTime**         | **string**                     |             | [optional] [default to undefined] |
| **taskDuration**      | **number**                     |             | [default to undefined]            |
| **description**       | **string**                     |             | [optional] [default to undefined] |
| **templateOptionMap** | **{ [key: string]: string; }** |             | [default to undefined]            |
| **checkTime**         | **string**                     |             | [optional] [default to undefined] |

## Example

```typescript
import { SendEfTemplateRequestDtlDto } from './api'

const instance: SendEfTemplateRequestDtlDto = {
  templateId,
  startTime,
  taskDuration,
  description,
  templateOptionMap,
  checkTime,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

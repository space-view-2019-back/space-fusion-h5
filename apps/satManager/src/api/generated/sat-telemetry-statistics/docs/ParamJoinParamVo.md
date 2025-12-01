# ParamJoinParamVo

## Properties

| Name              | Type                                                | Description | Notes                             |
| ----------------- | --------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**   | **string**                                          |             | [optional] [default to undefined] |
| **satelliteTime** | **string**                                          |             | [optional] [default to undefined] |
| **insertTime**    | **string**                                          |             | [optional] [default to undefined] |
| **paraDataGroup** | [**{ [key: string]: BParamData; }**](BParamData.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { ParamJoinParamVo } from './api'

const instance: ParamJoinParamVo = {
  satelliteId,
  satelliteTime,
  insertTime,
  paraDataGroup,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

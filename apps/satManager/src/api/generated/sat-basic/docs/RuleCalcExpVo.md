# RuleCalcExpVo

## Properties

| Name         | Type                                               | Description | Notes                             |
| ------------ | -------------------------------------------------- | ----------- | --------------------------------- |
| **fakeId**   | **string**                                         |             | [optional] [default to undefined] |
| **type**     | **string**                                         |             | [default to undefined]            |
| **form**     | [**RuleParamVo**](RuleParamVo.md)                  |             | [optional] [default to undefined] |
| **logic**    | **string**                                         |             | [optional] [default to undefined] |
| **children** | [**Array&lt;RuleCalcExpVo&gt;**](RuleCalcExpVo.md) |             | [optional] [default to undefined] |
| **isLast**   | **boolean**                                        |             | [optional] [default to undefined] |

## Example

```typescript
import { RuleCalcExpVo } from './api'

const instance: RuleCalcExpVo = {
  fakeId,
  type,
  form,
  logic,
  children,
  isLast,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

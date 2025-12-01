# SaveWatchRuleConfigDTO

## Properties

| Name              | Type                                                        | Description | Notes                             |
| ----------------- | ----------------------------------------------------------- | ----------- | --------------------------------- |
| **id**            | **string**                                                  |             | [optional] [default to undefined] |
| **type**          | **string**                                                  |             | [default to undefined]            |
| **ruleTitle**     | **string**                                                  |             | [default to undefined]            |
| **ruleDesc**      | **string**                                                  |             | [optional] [default to undefined] |
| **typeId**        | **string**                                                  |             | [optional] [default to undefined] |
| **handleConfig**  | [**WatchRuleHandleConfigDTO**](WatchRuleHandleConfigDTO.md) |             | [default to undefined]            |
| **formulaResult** | **boolean**                                                 |             | [default to undefined]            |
| **satelliteId**   | **string**                                                  |             | [default to undefined]            |
| **validCount**    | **number**                                                  |             | [default to undefined]            |
| **unitId**        | **string**                                                  |             | [optional] [default to undefined] |
| **formulaInfo**   | [**RuleCalcExpVo**](RuleCalcExpVo.md)                       |             | [default to undefined]            |
| **errorInfo**     | [**ErrorInfoVo**](ErrorInfoVo.md)                           |             | [optional] [default to undefined] |
| **applyList**     | **Array&lt;string&gt;**                                     |             | [default to undefined]            |
| **verifyList**    | **Array&lt;string&gt;**                                     |             | [default to undefined]            |

## Example

```typescript
import { SaveWatchRuleConfigDTO } from './api'

const instance: SaveWatchRuleConfigDTO = {
  id,
  type,
  ruleTitle,
  ruleDesc,
  typeId,
  handleConfig,
  formulaResult,
  satelliteId,
  validCount,
  unitId,
  formulaInfo,
  errorInfo,
  applyList,
  verifyList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

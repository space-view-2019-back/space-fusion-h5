# QueryWatchVo

## Properties

| Name                  | Type                                                | Description | Notes                             |
| --------------------- | --------------------------------------------------- | ----------- | --------------------------------- |
| **dataId**            | **string**                                          |             | [optional] [default to undefined] |
| **watchRuleId**       | **string**                                          |             | [optional] [default to undefined] |
| **desc**              | **string**                                          |             | [optional] [default to undefined] |
| **target**            | **string**                                          |             | [optional] [default to undefined] |
| **errorInfo**         | [**BError**](BError.md)                             |             | [optional] [default to undefined] |
| **watchMap**          | [**{ [key: string]: BWatchRule; }**](BWatchRule.md) |             | [optional] [default to undefined] |
| **updateUser**        | **string**                                          |             | [optional] [default to undefined] |
| **applyCache**        | [**BWatchApplyCache**](BWatchApplyCache.md)         |             | [optional] [default to undefined] |
| **disable**           | **boolean**                                         |             | [optional] [default to undefined] |
| **unitId**            | **string**                                          |             | [optional] [default to undefined] |
| **commitUser**        | **string**                                          |             | [optional] [default to undefined] |
| **titleInfo**         | **string**                                          |             | [optional] [default to undefined] |
| **versionId**         | **string**                                          |             | [optional] [default to undefined] |
| **updateTime**        | **string**                                          |             | [optional] [default to undefined] |
| **satelliteId**       | **string**                                          |             | [optional] [default to undefined] |
| **formulaResult**     | **boolean**                                         |             | [optional] [default to undefined] |
| **source**            | **number**                                          |             | [optional] [default to undefined] |
| **anomalyResult**     | [**AnomalyResult**](AnomalyResult.md)               |             | [optional] [default to undefined] |
| **anomalyResultTime** | **string**                                          |             | [optional] [default to undefined] |
| **handleFlag**        | **number**                                          |             | [optional] [default to undefined] |
| **paramType**         | **string**                                          |             | [optional] [default to undefined] |
| **applyStatus**       | **string**                                          |             | [optional] [default to undefined] |

## Example

```typescript
import { QueryWatchVo } from './api'

const instance: QueryWatchVo = {
  dataId,
  watchRuleId,
  desc,
  target,
  errorInfo,
  watchMap,
  updateUser,
  applyCache,
  disable,
  unitId,
  commitUser,
  titleInfo,
  versionId,
  updateTime,
  satelliteId,
  formulaResult,
  source,
  anomalyResult,
  anomalyResultTime,
  handleFlag,
  paramType,
  applyStatus,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

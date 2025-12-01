# ParamAnalyzeVO

## Properties

| Name              | Type                                                         | Description | Notes                             |
| ----------------- | ------------------------------------------------------------ | ----------- | --------------------------------- |
| **id**            | **string**                                                   |             | [optional] [default to undefined] |
| **mainParam**     | [**ConditionalParamVO**](ConditionalParamVO.md)              |             | [optional] [default to undefined] |
| **relatedParams** | [**Array&lt;ConditionalParamVO&gt;**](ConditionalParamVO.md) |             | [optional] [default to undefined] |
| **analyzeType**   | **string**                                                   |             | [optional] [default to undefined] |

## Example

```typescript
import { ParamAnalyzeVO } from './api'

const instance: ParamAnalyzeVO = {
  id,
  mainParam,
  relatedParams,
  analyzeType,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

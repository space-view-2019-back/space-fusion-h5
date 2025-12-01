# BatchParamAnalyzeDTO

## Properties

| Name                 | Type                                                 | Description | Notes                             |
| -------------------- | ---------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**      | **string**                                           |             | [optional] [default to undefined] |
| **analyzeTimeList**  | [**Array&lt;TimeRangeVO&gt;**](TimeRangeVO.md)       |             | [optional] [default to undefined] |
| **dateFmt**          | **string**                                           |             | [optional] [default to undefined] |
| **paramAnalyzeList** | [**Array&lt;ParamAnalyzeVO&gt;**](ParamAnalyzeVO.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { BatchParamAnalyzeDTO } from './api'

const instance: BatchParamAnalyzeDTO = {
  satelliteId,
  analyzeTimeList,
  dateFmt,
  paramAnalyzeList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

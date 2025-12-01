# ShowFrameVo

## Properties

| Name              | Type                                                         | Description | Notes                             |
| ----------------- | ------------------------------------------------------------ | ----------- | --------------------------------- |
| **seq**           | **number**                                                   |             | [optional] [default to undefined] |
| **satelliteId**   | **string**                                                   |             | [optional] [default to undefined] |
| **satelliteTime** | **string**                                                   |             | [optional] [default to undefined] |
| **insertTime**    | **string**                                                   |             | [optional] [default to undefined] |
| **telemetryType** | **string**                                                   |             | [optional] [default to undefined] |
| **frameData**     | **string**                                                   |             | [optional] [default to undefined] |
| **decryptData**   | **string**                                                   |             | [optional] [default to undefined] |
| **packageVoList** | [**Array&lt;ShowFramePackageVo&gt;**](ShowFramePackageVo.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { ShowFrameVo } from './api'

const instance: ShowFrameVo = {
  seq,
  satelliteId,
  satelliteTime,
  insertTime,
  telemetryType,
  frameData,
  decryptData,
  packageVoList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

# SaveSatelliteUnitBo

## Properties

| Name               | Type                                                                       | Description | Notes                             |
| ------------------ | -------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **id**             | **string**                                                                 |             | [optional] [default to undefined] |
| **unitType**       | **string**                                                                 |             | [default to undefined]            |
| **sysCode**        | **string**                                                                 |             | [default to undefined]            |
| **unitGroup**      | **string**                                                                 |             | [default to undefined]            |
| **unitStyle**      | **string**                                                                 |             | [default to undefined]            |
| **providerName**   | **string**                                                                 |             | [default to undefined]            |
| **device**         | **string**                                                                 |             | [default to undefined]            |
| **unitPersonList** | [**Array&lt;SatelliteUnitPersonInfoBo&gt;**](SatelliteUnitPersonInfoBo.md) |             | [default to undefined]            |

## Example

```typescript
import { SaveSatelliteUnitBo } from './api'

const instance: SaveSatelliteUnitBo = {
  id,
  unitType,
  sysCode,
  unitGroup,
  unitStyle,
  providerName,
  device,
  unitPersonList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

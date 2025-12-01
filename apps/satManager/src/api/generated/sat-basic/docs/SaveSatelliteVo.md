# SaveSatelliteVo

## Properties

| Name                     | Type                                        | Description | Notes                             |
| ------------------------ | ------------------------------------------- | ----------- | --------------------------------- |
| **id**                   | **string**                                  |             | [default to undefined]            |
| **cnName**               | **string**                                  |             | [optional] [default to undefined] |
| **enName**               | **string**                                  |             | [optional] [default to undefined] |
| **catalogNumber**        | **string**                                  |             | [optional] [default to undefined] |
| **stationCatalogNumber** | **string**                                  |             | [optional] [default to undefined] |
| **orbitDip**             | **string**                                  |             | [optional] [default to undefined] |
| **orbitHeight**          | **string**                                  |             | [optional] [default to undefined] |
| **launchTime**           | **string**                                  |             | [optional] [default to undefined] |
| **expInfo**              | **string**                                  |             | [optional] [default to undefined] |
| **description**          | **string**                                  |             | [optional] [default to undefined] |
| **lifeYear**             | **number**                                  |             | [optional] [default to undefined] |
| **chiefDesignerList**    | **Array&lt;string&gt;**                     |             | [optional] [default to undefined] |
| **chiefDesigner**        | **string**                                  |             | [optional] [default to undefined] |
| **operationsManager**    | **string**                                  |             | [optional] [default to undefined] |
| **satelliteExpInfo**     | [**SatelliteExpInfo**](SatelliteExpInfo.md) |             | [default to undefined]            |
| **stationIdList**        | **Array&lt;string&gt;**                     |             | [optional] [default to undefined] |

## Example

```typescript
import { SaveSatelliteVo } from './api'

const instance: SaveSatelliteVo = {
  id,
  cnName,
  enName,
  catalogNumber,
  stationCatalogNumber,
  orbitDip,
  orbitHeight,
  launchTime,
  expInfo,
  description,
  lifeYear,
  chiefDesignerList,
  chiefDesigner,
  operationsManager,
  satelliteExpInfo,
  stationIdList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)

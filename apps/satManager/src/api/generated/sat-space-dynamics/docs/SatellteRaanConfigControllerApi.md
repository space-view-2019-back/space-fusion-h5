# SatellteRaanConfigControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

| Method                                                                      | HTTP request              | Description |
| --------------------------------------------------------------------------- | ------------------------- | ----------- |
| [**satellteRaanConfigControllerList**](#satellteraanconfigcontrollerlist)   | **POST** /raanConfig/list |             |
| [**satellteRaanConfigControllerQuery**](#satellteraanconfigcontrollerquery) | **POST** /raanConfig/save |             |

# **satellteRaanConfigControllerList**

> CommonResponseListBSatelliteDegConfig satellteRaanConfigControllerList(querySatelliteDegConfigDTO)

### Example

```typescript
import {
  Configuration,
  QuerySatelliteDegConfigDTO,
  SatellteRaanConfigControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatellteRaanConfigControllerApi(configuration)

let querySatelliteDegConfigDTO: QuerySatelliteDegConfigDTO //

const { status, data } = await apiInstance.satellteRaanConfigControllerList(
  querySatelliteDegConfigDTO
)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **querySatelliteDegConfigDTO** | **QuerySatelliteDegConfigDTO** |             |       |

### Return type

**CommonResponseListBSatelliteDegConfig**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **satellteRaanConfigControllerQuery**

> CommonResponseObject satellteRaanConfigControllerQuery(satelliteDegConfigDTO)

### Example

```typescript
import {
  Configuration,
  SatelliteDegConfigDTO,
  SatellteRaanConfigControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatellteRaanConfigControllerApi(configuration)

let satelliteDegConfigDTO: SatelliteDegConfigDTO //

const { status, data } = await apiInstance.satellteRaanConfigControllerQuery(
  satelliteDegConfigDTO
)
```

### Parameters

| Name                      | Type                      | Description | Notes |
| ------------------------- | ------------------------- | ----------- | ----- |
| **satelliteDegConfigDTO** | **SatelliteDegConfigDTO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# SatelliteStationControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                                                                            | HTTP request                                                  | Description |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------- |
| [**satelliteStationControllerGetStationBySatelliteIdAndFunction**](#satellitestationcontrollergetstationbysatelliteidandfunction) | **POST** /satelliteStation/getStationBySatelliteIdAndFunction |             |

# **satelliteStationControllerGetStationBySatelliteIdAndFunction**

> CommonResponseListBStation satelliteStationControllerGetStationBySatelliteIdAndFunction()

### Example

```typescript
import { Configuration, SatelliteStationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteStationControllerApi(configuration)

let satelliteId: string // (default to undefined)
let functions: string // (default to undefined)

const { status, data } =
  await apiInstance.satelliteStationControllerGetStationBySatelliteIdAndFunction(
    satelliteId,
    functions
  )
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |
| **functions**   | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseListBStation**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

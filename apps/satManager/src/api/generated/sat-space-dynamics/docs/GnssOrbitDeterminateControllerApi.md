# GnssOrbitDeterminateControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

| Method                                                                                                          | HTTP request                                         | Description |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------- |
| [**gnssOrbitDeterminateControllerPredictSatelliteState**](#gnssorbitdeterminatecontrollerpredictsatellitestate) | **POST** /gnssOrbitDeterminate/predictSatelliteState |             |

# **gnssOrbitDeterminateControllerPredictSatelliteState**

> CommonResponseObject gnssOrbitDeterminateControllerPredictSatelliteState(gnssPredictDTO)

### Example

```typescript
import {
  Configuration,
  GnssOrbitDeterminateControllerApi,
  GnssPredictDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new GnssOrbitDeterminateControllerApi(configuration)

let gnssPredictDTO: GnssPredictDTO //

const { status, data } =
  await apiInstance.gnssOrbitDeterminateControllerPredictSatelliteState(
    gnssPredictDTO
  )
```

### Parameters

| Name               | Type               | Description | Notes |
| ------------------ | ------------------ | ----------- | ----- |
| **gnssPredictDTO** | **GnssPredictDTO** |             |       |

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

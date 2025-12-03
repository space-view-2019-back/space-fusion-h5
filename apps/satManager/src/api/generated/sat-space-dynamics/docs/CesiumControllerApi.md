# CesiumControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

| Method                                                                        | HTTP request                        | Description |
| ----------------------------------------------------------------------------- | ----------------------------------- | ----------- |
| [**cesiumControllerGetCzmlByCondition**](#cesiumcontrollergetczmlbycondition) | **POST** /cesium/getCzmlByCondition |             |

# **cesiumControllerGetCzmlByCondition**

> CommonResponseString cesiumControllerGetCzmlByCondition(queryAnySatelliteDTO)

### Example

```typescript
import { CesiumControllerApi, Configuration, QueryAnySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new CesiumControllerApi(configuration)

let queryAnySatelliteDTO: QueryAnySatelliteDTO //

const { status, data } =
  await apiInstance.cesiumControllerGetCzmlByCondition(queryAnySatelliteDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **queryAnySatelliteDTO** | **QueryAnySatelliteDTO** |             |       |

### Return type

**CommonResponseString**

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

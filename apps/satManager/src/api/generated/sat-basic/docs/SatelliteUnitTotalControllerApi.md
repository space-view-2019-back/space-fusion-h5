# SatelliteUnitTotalControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                                  | HTTP request                             | Description |
| --------------------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| [**satelliteUnitTotalControllerTotalDetail**](#satelliteunittotalcontrollertotaldetail) | **POST** /satelliteUnitTotal/totalDetail |             |
| [**satelliteUnitTotalControllerTotalInfo**](#satelliteunittotalcontrollertotalinfo)     | **POST** /satelliteUnitTotal/totalInfo   |             |

# **satelliteUnitTotalControllerTotalDetail**

> CommonResponseShowSatUnitTotalDetail satelliteUnitTotalControllerTotalDetail(querySatUnitTotalDetail)

### Example

```typescript
import {
  Configuration,
  QuerySatUnitTotalDetail,
  SatelliteUnitTotalControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitTotalControllerApi(configuration)

let querySatUnitTotalDetail: QuerySatUnitTotalDetail //

const { status, data } =
  await apiInstance.satelliteUnitTotalControllerTotalDetail(
    querySatUnitTotalDetail
  )
```

### Parameters

| Name                        | Type                        | Description | Notes |
| --------------------------- | --------------------------- | ----------- | ----- |
| **querySatUnitTotalDetail** | **QuerySatUnitTotalDetail** |             |       |

### Return type

**CommonResponseShowSatUnitTotalDetail**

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

# **satelliteUnitTotalControllerTotalInfo**

> CommonResponseShowSatelliteUnitTotal satelliteUnitTotalControllerTotalInfo(querySatelliteUnitTotal)

### Example

```typescript
import {
  Configuration,
  QuerySatelliteUnitTotal,
  SatelliteUnitTotalControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitTotalControllerApi(configuration)

let querySatelliteUnitTotal: QuerySatelliteUnitTotal //

const { status, data } =
  await apiInstance.satelliteUnitTotalControllerTotalInfo(
    querySatelliteUnitTotal
  )
```

### Parameters

| Name                        | Type                        | Description | Notes |
| --------------------------- | --------------------------- | ----------- | ----- |
| **querySatelliteUnitTotal** | **QuerySatelliteUnitTotal** |             |       |

### Return type

**CommonResponseShowSatelliteUnitTotal**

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

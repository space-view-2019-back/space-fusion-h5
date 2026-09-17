# SatelliteDataAnalysisControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**satelliteDataAnalysisControllerDataVolume**](#satellitedataanalysiscontrollerdatavolume) | **POST** /satelliteDataAnalysis/dataVolume | |
|[**satelliteDataAnalysisControllerGetSatelliteProviderMapping**](#satellitedataanalysiscontrollergetsatelliteprovidermapping) | **POST** /satelliteDataAnalysis/getSatelliteProviderMapping | |
|[**satelliteDataAnalysisControllerUpdateSatelliteProviderMapping**](#satellitedataanalysiscontrollerupdatesatelliteprovidermapping) | **POST** /satelliteDataAnalysis/updateSatelliteProviderMapping | |

# **satelliteDataAnalysisControllerDataVolume**
> CommonResponseListSatelliteVolume satelliteDataAnalysisControllerDataVolume(dataVolumeQueryDTO)


### Example

```typescript
import {
    SatelliteDataAnalysisControllerApi,
    Configuration,
    DataVolumeQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteDataAnalysisControllerApi(configuration);

let dataVolumeQueryDTO: DataVolumeQueryDTO; //

const { status, data } = await apiInstance.satelliteDataAnalysisControllerDataVolume(
    dataVolumeQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataVolumeQueryDTO** | **DataVolumeQueryDTO**|  | |


### Return type

**CommonResponseListSatelliteVolume**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **satelliteDataAnalysisControllerGetSatelliteProviderMapping**
> CommonResponseMapStringString satelliteDataAnalysisControllerGetSatelliteProviderMapping()


### Example

```typescript
import {
    SatelliteDataAnalysisControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteDataAnalysisControllerApi(configuration);

const { status, data } = await apiInstance.satelliteDataAnalysisControllerGetSatelliteProviderMapping();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseMapStringString**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **satelliteDataAnalysisControllerUpdateSatelliteProviderMapping**
> CommonResponseMapStringString satelliteDataAnalysisControllerUpdateSatelliteProviderMapping(requestBody)


### Example

```typescript
import {
    SatelliteDataAnalysisControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteDataAnalysisControllerApi(configuration);

let requestBody: { [key: string]: string; }; //

const { status, data } = await apiInstance.satelliteDataAnalysisControllerUpdateSatelliteProviderMapping(
    requestBody
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **requestBody** | **{ [key: string]: string; }**|  | |


### Return type

**CommonResponseMapStringString**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)


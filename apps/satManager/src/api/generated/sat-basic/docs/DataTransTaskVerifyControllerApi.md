# DataTransTaskVerifyControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**dataTransTaskVerifyControllerGetSatelliteCodeMapping**](#datatranstaskverifycontrollergetsatellitecodemapping) | **POST** /dataTransTaskVerify/getSatelliteCodeMapping | |
|[**dataTransTaskVerifyControllerGetSatelliteNameMapping**](#datatranstaskverifycontrollergetsatellitenamemapping) | **POST** /dataTransTaskVerify/getSatelliteNameMapping | |
|[**dataTransTaskVerifyControllerUpdateSatelliteCodeMapping**](#datatranstaskverifycontrollerupdatesatellitecodemapping) | **POST** /dataTransTaskVerify/updateSatelliteCodeMapping | |
|[**dataTransTaskVerifyControllerUpdateSatelliteNameMapping**](#datatranstaskverifycontrollerupdatesatellitenamemapping) | **POST** /dataTransTaskVerify/updateSatelliteNameMapping | |
|[**dataTransTaskVerifyControllerVerify**](#datatranstaskverifycontrollerverify) | **POST** /dataTransTaskVerify/verify | |

# **dataTransTaskVerifyControllerGetSatelliteCodeMapping**
> CommonResponseMapStringString dataTransTaskVerifyControllerGetSatelliteCodeMapping()


### Example

```typescript
import {
    DataTransTaskVerifyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransTaskVerifyControllerApi(configuration);

const { status, data } = await apiInstance.dataTransTaskVerifyControllerGetSatelliteCodeMapping();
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

# **dataTransTaskVerifyControllerGetSatelliteNameMapping**
> CommonResponseMapStringString dataTransTaskVerifyControllerGetSatelliteNameMapping()


### Example

```typescript
import {
    DataTransTaskVerifyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransTaskVerifyControllerApi(configuration);

const { status, data } = await apiInstance.dataTransTaskVerifyControllerGetSatelliteNameMapping();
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

# **dataTransTaskVerifyControllerUpdateSatelliteCodeMapping**
> CommonResponseMapStringString dataTransTaskVerifyControllerUpdateSatelliteCodeMapping(requestBody)


### Example

```typescript
import {
    DataTransTaskVerifyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransTaskVerifyControllerApi(configuration);

let requestBody: { [key: string]: string; }; //

const { status, data } = await apiInstance.dataTransTaskVerifyControllerUpdateSatelliteCodeMapping(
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

# **dataTransTaskVerifyControllerUpdateSatelliteNameMapping**
> CommonResponseMapStringString dataTransTaskVerifyControllerUpdateSatelliteNameMapping(requestBody)


### Example

```typescript
import {
    DataTransTaskVerifyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransTaskVerifyControllerApi(configuration);

let requestBody: { [key: string]: string; }; //

const { status, data } = await apiInstance.dataTransTaskVerifyControllerUpdateSatelliteNameMapping(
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

# **dataTransTaskVerifyControllerVerify**
> CommonResponseDataTransTaskVerifyVO dataTransTaskVerifyControllerVerify()


### Example

```typescript
import {
    DataTransTaskVerifyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransTaskVerifyControllerApi(configuration);

let file: File; // (default to undefined)
let startTime: string; // (default to undefined)
let endTime: string; // (default to undefined)

const { status, data } = await apiInstance.dataTransTaskVerifyControllerVerify(
    file,
    startTime,
    endTime
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **file** | [**File**] |  | defaults to undefined|
| **startTime** | [**string**] |  | defaults to undefined|
| **endTime** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseDataTransTaskVerifyVO**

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


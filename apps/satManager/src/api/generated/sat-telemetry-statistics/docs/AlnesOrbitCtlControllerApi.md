# AlnesOrbitCtlControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-telemetry-statistics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**alnesOrbitCtlControllerAutoCalc**](#alnesorbitctlcontrollerautocalc) | **POST** /alnesOrbitCtl/autoCalc | |
|[**alnesOrbitCtlControllerGenerateFile**](#alnesorbitctlcontrollergeneratefile) | **POST** /alnesOrbitCtl/generateFile | |
|[**alnesOrbitCtlControllerListPage**](#alnesorbitctlcontrollerlistpage) | **POST** /alnesOrbitCtl/listPage | |
|[**alnesOrbitCtlControllerManualCalc**](#alnesorbitctlcontrollermanualcalc) | **POST** /alnesOrbitCtl/manualCalc | |

# **alnesOrbitCtlControllerAutoCalc**
> CommonResponseObject alnesOrbitCtlControllerAutoCalc()


### Example

```typescript
import {
    AlnesOrbitCtlControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCtlControllerApi(configuration);

let telemetryPlanId: string; // (default to undefined)

const { status, data } = await apiInstance.alnesOrbitCtlControllerAutoCalc(
    telemetryPlanId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **telemetryPlanId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseObject**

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

# **alnesOrbitCtlControllerGenerateFile**
> CommonResponseObject alnesOrbitCtlControllerGenerateFile(generateOrbitalCtlPlanDTO)


### Example

```typescript
import {
    AlnesOrbitCtlControllerApi,
    Configuration,
    GenerateOrbitalCtlPlanDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCtlControllerApi(configuration);

let generateOrbitalCtlPlanDTO: GenerateOrbitalCtlPlanDTO; //

const { status, data } = await apiInstance.alnesOrbitCtlControllerGenerateFile(
    generateOrbitalCtlPlanDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateOrbitalCtlPlanDTO** | **GenerateOrbitalCtlPlanDTO**|  | |


### Return type

**CommonResponseObject**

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

# **alnesOrbitCtlControllerListPage**
> CommonResponsePageBAlnesOrbitCtl alnesOrbitCtlControllerListPage(queryOrbitalCtlCalcDTO)


### Example

```typescript
import {
    AlnesOrbitCtlControllerApi,
    Configuration,
    QueryOrbitalCtlCalcDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCtlControllerApi(configuration);

let queryOrbitalCtlCalcDTO: QueryOrbitalCtlCalcDTO; //

const { status, data } = await apiInstance.alnesOrbitCtlControllerListPage(
    queryOrbitalCtlCalcDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryOrbitalCtlCalcDTO** | **QueryOrbitalCtlCalcDTO**|  | |


### Return type

**CommonResponsePageBAlnesOrbitCtl**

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

# **alnesOrbitCtlControllerManualCalc**
> CommonResponseObject alnesOrbitCtlControllerManualCalc(orbitalCtlManualCalcParamDTO)


### Example

```typescript
import {
    AlnesOrbitCtlControllerApi,
    Configuration,
    OrbitalCtlManualCalcParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCtlControllerApi(configuration);

let orbitalCtlManualCalcParamDTO: OrbitalCtlManualCalcParamDTO; //

const { status, data } = await apiInstance.alnesOrbitCtlControllerManualCalc(
    orbitalCtlManualCalcParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **orbitalCtlManualCalcParamDTO** | **OrbitalCtlManualCalcParamDTO**|  | |


### Return type

**CommonResponseObject**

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


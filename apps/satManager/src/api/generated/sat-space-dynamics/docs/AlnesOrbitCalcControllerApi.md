# AlnesOrbitCalcControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**alnesOrbitCalcControllerCalcMeanOrbit**](#alnesorbitcalccontrollercalcmeanorbit) | **POST** /alnesOrbitCalc/calcMeanOrbit | 根据GNSS计算的卫星轨道平根|
|[**alnesOrbitCalcControllerCalcMeanOrbit_0**](#alnesorbitcalccontrollercalcmeanorbit_0) | **POST** /alnesOrbitCalc/calcMeanOrbitByFile | 根据GNSS文件计算的卫星轨道平根|
|[**alnesOrbitCalcControllerListPage**](#alnesorbitcalccontrollerlistpage) | **POST** /alnesOrbitCalc/listPage | |
|[**alnesOrbitCalcControllerManualCalc**](#alnesorbitcalccontrollermanualcalc) | **POST** /alnesOrbitCalc/manualCalc | |
|[**alnesOrbitCalcControllerManualEndPlan**](#alnesorbitcalccontrollermanualendplan) | **POST** /alnesOrbitCalc/manualEndPlan | 手动触发圈次出境|

# **alnesOrbitCalcControllerCalcMeanOrbit**
> CommonResponseBAlnesMeanOrbit alnesOrbitCalcControllerCalcMeanOrbit(calcMeanOrbitDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    CalcMeanOrbitDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let calcMeanOrbitDTO: CalcMeanOrbitDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerCalcMeanOrbit(
    calcMeanOrbitDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **calcMeanOrbitDTO** | **CalcMeanOrbitDTO**|  | |


### Return type

**CommonResponseBAlnesMeanOrbit**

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

# **alnesOrbitCalcControllerCalcMeanOrbit_0**
> CommonResponseBAlnesMeanOrbit alnesOrbitCalcControllerCalcMeanOrbit_0()


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    AlnesOrbitCalcControllerCalcMeanOrbitRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let satelliteId: string; // (default to undefined)
let alnesOrbitCalcControllerCalcMeanOrbitRequest: AlnesOrbitCalcControllerCalcMeanOrbitRequest; // (optional)

const { status, data } = await apiInstance.alnesOrbitCalcControllerCalcMeanOrbit_0(
    satelliteId,
    alnesOrbitCalcControllerCalcMeanOrbitRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **alnesOrbitCalcControllerCalcMeanOrbitRequest** | **AlnesOrbitCalcControllerCalcMeanOrbitRequest**|  | |
| **satelliteId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseBAlnesMeanOrbit**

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

# **alnesOrbitCalcControllerListPage**
> CommonResponsePageBAlnesOrbitCtl alnesOrbitCalcControllerListPage(queryOrbitalCtlDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    QueryOrbitalCtlDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let queryOrbitalCtlDTO: QueryOrbitalCtlDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerListPage(
    queryOrbitalCtlDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryOrbitalCtlDTO** | **QueryOrbitalCtlDTO**|  | |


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

# **alnesOrbitCalcControllerManualCalc**
> CommonResponseObject alnesOrbitCalcControllerManualCalc(satelliteManualDeployDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    SatelliteManualDeployDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let satelliteManualDeployDTO: SatelliteManualDeployDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerManualCalc(
    satelliteManualDeployDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteManualDeployDTO** | **SatelliteManualDeployDTO**|  | |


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

# **alnesOrbitCalcControllerManualEndPlan**
> CommonResponseObject alnesOrbitCalcControllerManualEndPlan(manualSatelliteDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    ManualSatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let manualSatelliteDTO: ManualSatelliteDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerManualEndPlan(
    manualSatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **manualSatelliteDTO** | **ManualSatelliteDTO**|  | |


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


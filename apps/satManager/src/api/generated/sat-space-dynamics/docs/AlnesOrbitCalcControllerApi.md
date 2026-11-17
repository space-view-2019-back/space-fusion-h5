# AlnesOrbitCalcControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**alnesOrbitCalcControllerAnalysisStation**](#alnesorbitcalccontrolleranalysisstation) | **POST** /alnesOrbitCalc/analysisStation | 地面站可见性分析|
|[**alnesOrbitCalcControllerBatchDownload**](#alnesorbitcalccontrollerbatchdownload) | **POST** /alnesOrbitCalc/batchDownload | |
|[**alnesOrbitCalcControllerBatchDownloadList**](#alnesorbitcalccontrollerbatchdownloadlist) | **GET** /alnesOrbitCalc/batchDownloadList | |
|[**alnesOrbitCalcControllerCalcMeanOrbit**](#alnesorbitcalccontrollercalcmeanorbit) | **POST** /alnesOrbitCalc/calcMeanOrbit | 根据GNSS计算的卫星轨道平根|
|[**alnesOrbitCalcControllerCalcMeanOrbitByFile**](#alnesorbitcalccontrollercalcmeanorbitbyfile) | **POST** /alnesOrbitCalc/calcMeanOrbitByFile | 根据GNSS文件计算的卫星轨道平根|
|[**alnesOrbitCalcControllerDownloadCtlFile**](#alnesorbitcalccontrollerdownloadctlfile) | **POST** /alnesOrbitCalc/downloadCtlFile | |
|[**alnesOrbitCalcControllerDownloadOrbitTxt**](#alnesorbitcalccontrollerdownloadorbittxt) | **POST** /alnesOrbitCalc/downloadOrbitTxt | |
|[**alnesOrbitCalcControllerGetEclipseData**](#alnesorbitcalccontrollergeteclipsedata) | **POST** /alnesOrbitCalc/getEclipseData | 获取卫星地影数据|
|[**alnesOrbitCalcControllerListPage**](#alnesorbitcalccontrollerlistpage) | **POST** /alnesOrbitCalc/listPage | |
|[**alnesOrbitCalcControllerManualCalc**](#alnesorbitcalccontrollermanualcalc) | **POST** /alnesOrbitCalc/manualCalc | |
|[**alnesOrbitCalcControllerManualEndPlan**](#alnesorbitcalccontrollermanualendplan) | **POST** /alnesOrbitCalc/manualEndPlan | 手动触发圈次出境|
|[**alnesOrbitCalcControllerOrbitChangeListPage**](#alnesorbitcalccontrollerorbitchangelistpage) | **POST** /alnesOrbitCalc/orbitChangeListPage | 分页查询轨道变化量（日）|
|[**alnesOrbitCalcControllerOrbitListenExcel**](#alnesorbitcalccontrollerorbitlistenexcel) | **POST** /alnesOrbitCalc/downloadOrbitListenExcel | |
|[**alnesOrbitCalcControllerTest**](#alnesorbitcalccontrollertest) | **POST** /alnesOrbitCalc/test | |
|[**alnesOrbitCalcControllerUseCtlData**](#alnesorbitcalccontrollerusectldata) | **POST** /alnesOrbitCalc/useCtlData | |

# **alnesOrbitCalcControllerAnalysisStation**
> CommonResponseListStationVisibilityResult alnesOrbitCalcControllerAnalysisStation(analysisStationDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    AnalysisStationDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let analysisStationDTO: AnalysisStationDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerAnalysisStation(
    analysisStationDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **analysisStationDTO** | **AnalysisStationDTO**|  | |


### Return type

**CommonResponseListStationVisibilityResult**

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

# **alnesOrbitCalcControllerBatchDownload**
> CommonResponseString alnesOrbitCalcControllerBatchDownload(batchOrbitDownloadDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    BatchOrbitDownloadDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let batchOrbitDownloadDTO: BatchOrbitDownloadDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerBatchDownload(
    batchOrbitDownloadDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchOrbitDownloadDTO** | **BatchOrbitDownloadDTO**|  | |


### Return type

**CommonResponseString**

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

# **alnesOrbitCalcControllerBatchDownloadList**
> CommonResponseListOrbitDownloadTaskBO alnesOrbitCalcControllerBatchDownloadList()


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

const { status, data } = await apiInstance.alnesOrbitCalcControllerBatchDownloadList();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListOrbitDownloadTaskBO**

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

# **alnesOrbitCalcControllerCalcMeanOrbitByFile**
> CommonResponseBAlnesMeanOrbit alnesOrbitCalcControllerCalcMeanOrbitByFile()


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    AlnesOrbitCalcControllerCalcMeanOrbitByFileRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let satelliteId: string; // (default to undefined)
let alnesOrbitCalcControllerCalcMeanOrbitByFileRequest: AlnesOrbitCalcControllerCalcMeanOrbitByFileRequest; // (optional)

const { status, data } = await apiInstance.alnesOrbitCalcControllerCalcMeanOrbitByFile(
    satelliteId,
    alnesOrbitCalcControllerCalcMeanOrbitByFileRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **alnesOrbitCalcControllerCalcMeanOrbitByFileRequest** | **AlnesOrbitCalcControllerCalcMeanOrbitByFileRequest**|  | |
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

# **alnesOrbitCalcControllerDownloadCtlFile**
> CommonResponseObject alnesOrbitCalcControllerDownloadCtlFile(generateOrbitalFileDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    GenerateOrbitalFileDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let generateOrbitalFileDTO: GenerateOrbitalFileDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerDownloadCtlFile(
    generateOrbitalFileDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateOrbitalFileDTO** | **GenerateOrbitalFileDTO**|  | |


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

# **alnesOrbitCalcControllerDownloadOrbitTxt**
> CommonResponseObject alnesOrbitCalcControllerDownloadOrbitTxt(generateOrbitalFileDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    GenerateOrbitalFileDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let generateOrbitalFileDTO: GenerateOrbitalFileDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerDownloadOrbitTxt(
    generateOrbitalFileDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateOrbitalFileDTO** | **GenerateOrbitalFileDTO**|  | |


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

# **alnesOrbitCalcControllerGetEclipseData**
> CommonResponseListEclipseCycle alnesOrbitCalcControllerGetEclipseData(queryEclipseDataDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    QueryEclipseDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let queryEclipseDataDTO: QueryEclipseDataDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerGetEclipseData(
    queryEclipseDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryEclipseDataDTO** | **QueryEclipseDataDTO**|  | |


### Return type

**CommonResponseListEclipseCycle**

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

# **alnesOrbitCalcControllerOrbitChangeListPage**
> CommonResponsePageBAlnesOrbitChange alnesOrbitCalcControllerOrbitChangeListPage(queryOrbitChangeDTO)

支持按卫星、生成日期范围检索每日首圈轨道变化量

### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    QueryOrbitChangeDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let queryOrbitChangeDTO: QueryOrbitChangeDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerOrbitChangeListPage(
    queryOrbitChangeDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryOrbitChangeDTO** | **QueryOrbitChangeDTO**|  | |


### Return type

**CommonResponsePageBAlnesOrbitChange**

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

# **alnesOrbitCalcControllerOrbitListenExcel**
> CommonResponseObject alnesOrbitCalcControllerOrbitListenExcel(generateOrbitalFileDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    GenerateOrbitalFileDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let generateOrbitalFileDTO: GenerateOrbitalFileDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerOrbitListenExcel(
    generateOrbitalFileDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateOrbitalFileDTO** | **GenerateOrbitalFileDTO**|  | |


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

# **alnesOrbitCalcControllerTest**
> CommonResponseObject alnesOrbitCalcControllerTest()


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let dataId: string; // (default to undefined)

const { status, data } = await apiInstance.alnesOrbitCalcControllerTest(
    dataId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataId** | [**string**] |  | defaults to undefined|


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

# **alnesOrbitCalcControllerUseCtlData**
> CommonResponseObject alnesOrbitCalcControllerUseCtlData(useOrbitalDataDTO)


### Example

```typescript
import {
    AlnesOrbitCalcControllerApi,
    Configuration,
    UseOrbitalDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlnesOrbitCalcControllerApi(configuration);

let useOrbitalDataDTO: UseOrbitalDataDTO; //

const { status, data } = await apiInstance.alnesOrbitCalcControllerUseCtlData(
    useOrbitalDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **useOrbitalDataDTO** | **UseOrbitalDataDTO**|  | |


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


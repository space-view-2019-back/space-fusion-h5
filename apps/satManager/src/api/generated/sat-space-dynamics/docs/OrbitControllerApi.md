# OrbitControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**orbitControllerEvolutionAnalysis**](#orbitcontrollerevolutionanalysis) | **POST** /orbit/evolutionAnalysis | 获取某时刻的相对相位图|
|[**orbitControllerMeanOrbitChart**](#orbitcontrollermeanorbitchart) | **POST** /orbit/meanOrbitChart | 获取平根轨道图表|
|[**orbitControllerMeanOrbitElementChart**](#orbitcontrollermeanorbitelementchart) | **POST** /orbit/meanOrbitElementChart | 获取相对相位图|
|[**orbitControllerMeanOrbitList**](#orbitcontrollermeanorbitlist) | **POST** /orbit/meanOrbitList | 获取平根轨道列表|
|[**orbitControllerSateFormation**](#orbitcontrollersateformation) | **POST** /orbit/sateFormation | 卫星编队|
|[**orbitControllerSateFormationTest**](#orbitcontrollersateformationtest) | **POST** /orbit/sateFormationTest | 卫星编队测试|
|[**orbitControllerTest**](#orbitcontrollertest) | **POST** /orbit/test2 | 测试内部接口|

# **orbitControllerEvolutionAnalysis**
> CommonResponseObject orbitControllerEvolutionAnalysis(querySatellitesDTO)

利用当前卫星进行轨道状态参数计算

### Example

```typescript
import {
    OrbitControllerApi,
    Configuration,
    QuerySatellitesDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrbitControllerApi(configuration);

let querySatellitesDTO: QuerySatellitesDTO; //

const { status, data } = await apiInstance.orbitControllerEvolutionAnalysis(
    querySatellitesDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatellitesDTO** | **QuerySatellitesDTO**|  | |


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

# **orbitControllerMeanOrbitChart**
> CommonResponseObject orbitControllerMeanOrbitChart(querySignSatMeanOrbitDTO)

查询指定卫星在时间范围内的平根轨道图表数据，包括RAAN、倾角、近地点幅角、半长轴、偏心率等参数

### Example

```typescript
import {
    OrbitControllerApi,
    Configuration,
    QuerySignSatMeanOrbitDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrbitControllerApi(configuration);

let querySignSatMeanOrbitDTO: QuerySignSatMeanOrbitDTO; //

const { status, data } = await apiInstance.orbitControllerMeanOrbitChart(
    querySignSatMeanOrbitDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySignSatMeanOrbitDTO** | **QuerySignSatMeanOrbitDTO**|  | |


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

# **orbitControllerMeanOrbitElementChart**
> CommonResponseObject orbitControllerMeanOrbitElementChart(queryMeanOrbitElementDTO)

查询指定时刻多个卫星的相对相位图数据

### Example

```typescript
import {
    OrbitControllerApi,
    Configuration,
    QueryMeanOrbitElementDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrbitControllerApi(configuration);

let queryMeanOrbitElementDTO: QueryMeanOrbitElementDTO; //

const { status, data } = await apiInstance.orbitControllerMeanOrbitElementChart(
    queryMeanOrbitElementDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryMeanOrbitElementDTO** | **QueryMeanOrbitElementDTO**|  | |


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

# **orbitControllerMeanOrbitList**
> CommonResponseObject orbitControllerMeanOrbitList(queryMeanOrbitDTO)

查询指定时间范围内多个卫星的平根轨道数据列表

### Example

```typescript
import {
    OrbitControllerApi,
    Configuration,
    QueryMeanOrbitDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrbitControllerApi(configuration);

let queryMeanOrbitDTO: QueryMeanOrbitDTO; //

const { status, data } = await apiInstance.orbitControllerMeanOrbitList(
    queryMeanOrbitDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryMeanOrbitDTO** | **QueryMeanOrbitDTO**|  | |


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

# **orbitControllerSateFormation**
> CommonResponseSateFormationVo orbitControllerSateFormation(querySateFormationDto)

查询指定时间的卫星编队信息

### Example

```typescript
import {
    OrbitControllerApi,
    Configuration,
    QuerySateFormationDto
} from './api';

const configuration = new Configuration();
const apiInstance = new OrbitControllerApi(configuration);

let querySateFormationDto: QuerySateFormationDto; //

const { status, data } = await apiInstance.orbitControllerSateFormation(
    querySateFormationDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySateFormationDto** | **QuerySateFormationDto**|  | |


### Return type

**CommonResponseSateFormationVo**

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

# **orbitControllerSateFormationTest**
> CommonResponseSateFormationVo orbitControllerSateFormationTest(querySateFormationDto)

测试卫星编队功能并推送结果

### Example

```typescript
import {
    OrbitControllerApi,
    Configuration,
    QuerySateFormationDto
} from './api';

const configuration = new Configuration();
const apiInstance = new OrbitControllerApi(configuration);

let querySateFormationDto: QuerySateFormationDto; //

const { status, data } = await apiInstance.orbitControllerSateFormationTest(
    querySateFormationDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySateFormationDto** | **QuerySateFormationDto**|  | |


### Return type

**CommonResponseSateFormationVo**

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

# **orbitControllerTest**
> CommonResponseObject orbitControllerTest()

内部测试接口，用于解析TLE数据

### Example

```typescript
import {
    OrbitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new OrbitControllerApi(configuration);

const { status, data } = await apiInstance.orbitControllerTest();
```

### Parameters
This endpoint does not have any parameters.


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


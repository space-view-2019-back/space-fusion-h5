# WatchRuleControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**watchRuleControllerAnalysisExp**](#watchrulecontrolleranalysisexp) | **POST** /watchRule/analysisExp | |
|[**watchRuleControllerApplyCenter**](#watchrulecontrollerapplycenter) | **POST** /watchRule/applyCenter | |
|[**watchRuleControllerApplyTransfer**](#watchrulecontrollerapplytransfer) | **POST** /watchRule/applyTransfer | |
|[**watchRuleControllerCancelApply**](#watchrulecontrollercancelapply) | **POST** /watchRule/cancelApply | |
|[**watchRuleControllerChangeStatus**](#watchrulecontrollerchangestatus) | **POST** /watchRule/changeStatus | |
|[**watchRuleControllerGenerateAnomalyResult**](#watchrulecontrollergenerateanomalyresult) | **POST** /watchRule/generateAnomalyResult | |
|[**watchRuleControllerOperateRule**](#watchrulecontrolleroperaterule) | **POST** /watchRule/operateRule | |
|[**watchRuleControllerQueryApplyLog**](#watchrulecontrollerqueryapplylog) | **POST** /watchRule/queryApplyLog | |
|[**watchRuleControllerQueryList**](#watchrulecontrollerquerylist) | **POST** /watchRule/queryList | |
|[**watchRuleControllerQuerySatelliteParam**](#watchrulecontrollerquerysatelliteparam) | **POST** /watchRule/querySatelliteParam | |
|[**watchRuleControllerQuerySatelliteParam_0**](#watchrulecontrollerquerysatelliteparam_0) | **POST** /watchRule/queryByParam | |
|[**watchRuleControllerRemove**](#watchrulecontrollerremove) | **POST** /watchRule/remove | |
|[**watchRuleControllerRuleTypeList**](#watchrulecontrollerruletypelist) | **GET** /watchRule/ruleTypeList | |
|[**watchRuleControllerSaveOrUpdateList**](#watchrulecontrollersaveorupdatelist) | **POST** /watchRule/saveOrUpdateList | |
|[**watchRuleControllerShowErrorInfo**](#watchrulecontrollershowerrorinfo) | **GET** /watchRule/showErrorInfo | |
|[**watchRuleControllerTransToChineseExp**](#watchrulecontrollertranstochineseexp) | **POST** /watchRule/transToChineseExp | |
|[**watchRuleControllerTransToExp**](#watchrulecontrollertranstoexp) | **POST** /watchRule/transToExp | |
|[**watchRuleControllerUnHandleCount**](#watchrulecontrollerunhandlecount) | **POST** /watchRule/unHandleCount | |
|[**watchRuleControllerUseAnomalyResult**](#watchrulecontrolleruseanomalyresult) | **POST** /watchRule/useAnomalyResult | |

# **watchRuleControllerAnalysisExp**
> CommonResponseRuleCalcExpVo watchRuleControllerAnalysisExp(transExpDto)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    TransExpDto
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let transExpDto: TransExpDto; //

const { status, data } = await apiInstance.watchRuleControllerAnalysisExp(
    transExpDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **transExpDto** | **TransExpDto**|  | |


### Return type

**CommonResponseRuleCalcExpVo**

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

# **watchRuleControllerApplyCenter**
> CommonResponsePageBWatchApplyCache watchRuleControllerApplyCenter(queryApplyCenterWatchDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryApplyCenterWatchDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryApplyCenterWatchDTO: QueryApplyCenterWatchDTO; //

const { status, data } = await apiInstance.watchRuleControllerApplyCenter(
    queryApplyCenterWatchDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryApplyCenterWatchDTO** | **QueryApplyCenterWatchDTO**|  | |


### Return type

**CommonResponsePageBWatchApplyCache**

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

# **watchRuleControllerApplyTransfer**
> CommonResponseObject watchRuleControllerApplyTransfer(ruleApplyTransmitDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    RuleApplyTransmitDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let ruleApplyTransmitDTO: RuleApplyTransmitDTO; //

const { status, data } = await apiInstance.watchRuleControllerApplyTransfer(
    ruleApplyTransmitDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleApplyTransmitDTO** | **RuleApplyTransmitDTO**|  | |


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

# **watchRuleControllerCancelApply**
> CommonResponseObject watchRuleControllerCancelApply()


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let versionId: string; // (default to undefined)

const { status, data } = await apiInstance.watchRuleControllerCancelApply(
    versionId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **versionId** | [**string**] |  | defaults to undefined|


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

# **watchRuleControllerChangeStatus**
> CommonResponseObject watchRuleControllerChangeStatus(updateWatchRuleStatusDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    UpdateWatchRuleStatusDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let updateWatchRuleStatusDTO: UpdateWatchRuleStatusDTO; //

const { status, data } = await apiInstance.watchRuleControllerChangeStatus(
    updateWatchRuleStatusDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateWatchRuleStatusDTO** | **UpdateWatchRuleStatusDTO**|  | |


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

# **watchRuleControllerGenerateAnomalyResult**
> CommonResponseObject watchRuleControllerGenerateAnomalyResult(generateAnomalyAnalyzeTask)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    GenerateAnomalyAnalyzeTask
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let generateAnomalyAnalyzeTask: GenerateAnomalyAnalyzeTask; //

const { status, data } = await apiInstance.watchRuleControllerGenerateAnomalyResult(
    generateAnomalyAnalyzeTask
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateAnomalyAnalyzeTask** | **GenerateAnomalyAnalyzeTask**|  | |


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

# **watchRuleControllerOperateRule**
> CommonResponseObject watchRuleControllerOperateRule(operateRuleDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    OperateRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let operateRuleDTO: OperateRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerOperateRule(
    operateRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operateRuleDTO** | **OperateRuleDTO**|  | |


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

# **watchRuleControllerQueryApplyLog**
> CommonResponseObject watchRuleControllerQueryApplyLog(queryApplyLogDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryApplyLogDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryApplyLogDTO: QueryApplyLogDTO; //

const { status, data } = await apiInstance.watchRuleControllerQueryApplyLog(
    queryApplyLogDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryApplyLogDTO** | **QueryApplyLogDTO**|  | |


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

# **watchRuleControllerQueryList**
> CommonResponseListQueryWatchGroupVo watchRuleControllerQueryList(queryJudeRuleDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryJudeRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryJudeRuleDTO: QueryJudeRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerQueryList(
    queryJudeRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryJudeRuleDTO** | **QueryJudeRuleDTO**|  | |


### Return type

**CommonResponseListQueryWatchGroupVo**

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

# **watchRuleControllerQuerySatelliteParam**
> CommonResponseMapLongListString watchRuleControllerQuerySatelliteParam(querySatelliteDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.watchRuleControllerQuerySatelliteParam(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseMapLongListString**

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

# **watchRuleControllerQuerySatelliteParam_0**
> CommonResponseMapLongListRuleParamVo watchRuleControllerQuerySatelliteParam_0(queryParamWatchRuleDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryParamWatchRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryParamWatchRuleDTO: QueryParamWatchRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerQuerySatelliteParam_0(
    queryParamWatchRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryParamWatchRuleDTO** | **QueryParamWatchRuleDTO**|  | |


### Return type

**CommonResponseMapLongListRuleParamVo**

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

# **watchRuleControllerRemove**
> CommonResponseObject watchRuleControllerRemove()


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let versionId: string; // (default to undefined)

const { status, data } = await apiInstance.watchRuleControllerRemove(
    versionId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **versionId** | [**string**] |  | defaults to undefined|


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

# **watchRuleControllerRuleTypeList**
> CommonResponseObject watchRuleControllerRuleTypeList()


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

const { status, data } = await apiInstance.watchRuleControllerRuleTypeList();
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

# **watchRuleControllerSaveOrUpdateList**
> CommonResponseObject watchRuleControllerSaveOrUpdateList(saveWatchRuleConfigDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let saveWatchRuleConfigDTO: Array<SaveWatchRuleConfigDTO>; //

const { status, data } = await apiInstance.watchRuleControllerSaveOrUpdateList(
    saveWatchRuleConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveWatchRuleConfigDTO** | **Array<SaveWatchRuleConfigDTO>**|  | |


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

# **watchRuleControllerShowErrorInfo**
> CommonResponseObject watchRuleControllerShowErrorInfo()


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let errorId: string; // (default to undefined)

const { status, data } = await apiInstance.watchRuleControllerShowErrorInfo(
    errorId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **errorId** | [**string**] |  | defaults to undefined|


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

# **watchRuleControllerTransToChineseExp**
> CommonResponseString watchRuleControllerTransToChineseExp(ruleCalcExpVo)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    RuleCalcExpVo
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let ruleCalcExpVo: RuleCalcExpVo; //

const { status, data } = await apiInstance.watchRuleControllerTransToChineseExp(
    ruleCalcExpVo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleCalcExpVo** | **RuleCalcExpVo**|  | |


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

# **watchRuleControllerTransToExp**
> CommonResponseString watchRuleControllerTransToExp(ruleCalcExpVo)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    RuleCalcExpVo
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let ruleCalcExpVo: RuleCalcExpVo; //

const { status, data } = await apiInstance.watchRuleControllerTransToExp(
    ruleCalcExpVo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleCalcExpVo** | **RuleCalcExpVo**|  | |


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

# **watchRuleControllerUnHandleCount**
> CommonResponseObject watchRuleControllerUnHandleCount(queryJudeRuleDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryJudeRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryJudeRuleDTO: QueryJudeRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerUnHandleCount(
    queryJudeRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryJudeRuleDTO** | **QueryJudeRuleDTO**|  | |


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

# **watchRuleControllerUseAnomalyResult**
> CommonResponseObject watchRuleControllerUseAnomalyResult(useAnomalyResultDTO)


### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    UseAnomalyResultDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let useAnomalyResultDTO: UseAnomalyResultDTO; //

const { status, data } = await apiInstance.watchRuleControllerUseAnomalyResult(
    useAnomalyResultDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **useAnomalyResultDTO** | **UseAnomalyResultDTO**|  | |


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

